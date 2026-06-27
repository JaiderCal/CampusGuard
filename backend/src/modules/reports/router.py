from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import List, Optional

from src.db.database import get_db
from src.modules.auth.models import User
from src.modules.auth.service import get_current_user, require_admin_role, require_admin_or_staff
from . import schemas, service
from src.modules.admin import schemas as admin_schemas
from src.modules.admin import service as admin_service

router = APIRouter()

# ==========================================
# ENDPOINTS PÚBLICOS DE CATÁLOGOS (ESTUDIANTES)
# ==========================================
@router.get("/categories", response_model=List[admin_schemas.IncidentCategoryResponse])
def list_public_categories(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Permite a los estudiantes listar categorías para su reporte"""
    return admin_service.get_categories(db=db, skip=0, limit=100)

@router.get("/catalog-tree")
def get_catalog_tree(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Retorna todo el árbol de catálogos síncronamente para alimentar el contexto global del frontend."""
    from src.modules.admin import models as admin_models
    
    categories = db.query(admin_models.IncidentCategory).filter(admin_models.IncidentCategory.is_active == True).all()
    subcategories = db.query(admin_models.IncidentSubcategory).filter(admin_models.IncidentSubcategory.is_active == True).all()
    campuses = db.query(admin_models.Campus).filter(admin_models.Campus.is_active == True).all()
    floors = db.query(admin_models.BuildingFloor).filter(admin_models.BuildingFloor.is_active == True).all()
    spaces = db.query(admin_models.RoomSpace).filter(admin_models.RoomSpace.is_active == True).all()
    areas = db.query(admin_models.TechnicalArea).filter(admin_models.TechnicalArea.is_active == True).all()

    return {
        "categories": [{"id": c.id, "name": c.name, "technical_area_id": c.technical_area_id} for c in categories],
        "subcategories": [{"id": s.id, "name": s.name, "category_id": s.category_id} for s in subcategories],
        "campuses": [{"id": c.id, "name": c.name} for c in campuses],
        "floors": [{"id": f.id, "name": f.name, "campus_id": f.campus_id} for f in floors],
        "spaces": [{"id": s.id, "name": s.name, "floor_id": s.floor_id} for s in spaces],
        "areas": [{"id": a.id, "name": a.name} for a in areas]
    }

# ==========================================
# GESTIÓN CORE DEL REPORTE
# ==========================================

@router.post("/", response_model=schemas.ReportResponse, status_code=status.HTTP_201_CREATED)
def create_report(
    report_in: schemas.ReportCreate, 
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Estudiante/Usuario crea un reporte nuevo con su ubicación en un solo paso."""
    return service.create_report(db=db, report_in=report_in, current_user_id=current_user.id)

@router.get("/", response_model=schemas.ReportPaginatedResponse)
def list_reports(
    skip: int = 0, 
    limit: int = 50, 
    status: Optional[str] = None,
    mine_only: bool = False,
    search: Optional[str] = None,
    category_id: Optional[int] = None,
    responsible_id: Optional[int] = None,
    date_from: Optional[str] = None,
    date_to: Optional[str] = None,
    sort_by: Optional[str] = None,
    sort_order: Optional[str] = 'desc',
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Retorna los reportes paginados y filtrados."""
    student_id = current_user.id if mine_only else None
    
    # Si es estudiante o rol que no sea admin/staff
    if current_user.role_id not in [1, 2] and not mine_only:
        student_id = current_user.id

    # Si es técnico (staff), forzar que solo vea lo suyo
    if current_user.role_id == 2:
        from src.modules.admin.models import StaffProfile
        staff = db.query(StaffProfile).filter(StaffProfile.user_id == current_user.id).first()
        if staff:
            responsible_id = staff.id
        else:
            responsible_id = -1 # ID inválido para que no vea nada si no tiene perfil
        
    return service.get_reports(
        db=db, skip=skip, limit=limit, status=status, student_id=student_id,
        search=search, category_id=category_id, responsible_id=responsible_id,
        date_from=date_from, date_to=date_to, sort_by=sort_by, sort_order=sort_order
    )

@router.get("/my-assignments", response_model=List[schemas.ReportResponse])
def get_my_assignments(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Retorna los reportes activamente asignados al técnico logueado."""
    return service.get_technician_reports(db=db, user_id=current_user.id)

@router.get("/{report_id}", response_model=schemas.ReportDetailResponse)
def get_report_detail(
    report_id: int, 
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Retorna ABSOLUTAMENTE TODO de un reporte (Fotos, historia, ubicación)."""
    report = service.get_report_detail(db=db, report_id=report_id)
    
    # Validaciones de seguridad
    if current_user.role_id == 2:  # Staff / Técnico
        from src.modules.admin.models import StaffProfile
        from src.modules.reports.models import TicketAssignment
        staff = db.query(StaffProfile).filter(StaffProfile.user_id == current_user.id).first()
        if not staff:
            raise HTTPException(status_code=403, detail="No tienes permisos para ver este caso.")
        
        # Verificar si tiene el ticket asignado
        assignment = db.query(TicketAssignment).filter(
            TicketAssignment.report_id == report_id,
            TicketAssignment.staff_profile_id == staff.id,
            TicketAssignment.is_active == True
        ).first()
        
        if not assignment:
            raise HTTPException(status_code=403, detail="No tienes permisos para ver este caso, no lo tienes asignado.")
            
    elif current_user.role_id not in [1, 2]: # Estudiante u otro
        if report.student_id != current_user.id:
            raise HTTPException(status_code=403, detail="No tienes permisos para ver este caso.")
            
    return report

# ==========================================
# EVIDENCIA 
# ==========================================

@router.post("/{report_id}/evidence", response_model=schemas.EvidenceResponse)
def upload_report_evidence(
    report_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Adjunta una fotografía al reporte. Retorna la URL generada."""
    # Tip: Aquí se valida MIME.
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="El archivo debe ser una imagen.")
        
    return service.upload_evidence(db=db, report_id=report_id, file=file, current_user_id=current_user.id)

# ==========================================
# WORKFLOW ADMINISTRATIVO (ADMINS)
# ==========================================

@router.post("/{report_id}/assign", response_model=schemas.TicketAssignmentResponse)
def assign_technician(
    report_id: int,
    payload: schemas.TicketAssignmentCreate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(require_admin_or_staff)
):
    """Administradores y Staff pueden asignar técnicos al incidente."""
    return service.assign_ticket(db=db, report_id=report_id, staff_profile_id=payload.staff_profile_id, admin_user_id=current_admin.id)

@router.patch("/{report_id}/status", response_model=schemas.ReportResponse)
def change_report_status(
    report_id: int,
    new_status: str,
    comment: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Comentar e iterar el flujo (Ej. PENDING -> IN_PROCESS). Admins y Técnicos asignados pueden cambiar estado."""
    return service.update_report_status(db=db, report_id=report_id, new_status=new_status, user_id=current_user.id, comment=comment)

@router.post("/{report_id}/comments", response_model=schemas.ReportDetailResponse)
def add_comment(
    report_id: int,
    payload: schemas.ReportCommentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Agrega un comentario a la línea de vida del caso sin cambiar su estado."""
    return service.add_comment(
        db=db, report_id=report_id, user_id=current_user.id,
        comment=payload.comment, is_internal=payload.is_internal
    )

@router.post("/{report_id}/resolve", response_model=schemas.ResolutionLogResponse)
def resolve_ticket(
    report_id: int,
    payload: schemas.ResolutionLogCreate,
    technician_staff_id: int, # Idealmente ligado al user activo, aquí en param para el MVP
    db: Session = Depends(get_db),
    current_admin: User = Depends(require_admin_or_staff)
):
    """Cierra el ticket dejando la bitácora técnica."""
    return service.resolve_report(
        db=db, 
        report_id=report_id, 
        resolution_desc=payload.intervention_description, 
        technician_staff_id=technician_staff_id, 
        current_user_id=current_admin.id
    )
