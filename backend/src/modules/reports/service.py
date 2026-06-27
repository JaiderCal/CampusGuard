import os
import shutil
from datetime import datetime
import uuid
from sqlalchemy.orm import Session
from sqlalchemy.sql import func
from fastapi import HTTPException, UploadFile

from . import models, schemas
from src.modules.auth.models import User

# Directorio base para guardar las fotos (Local Storage)
UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

# ==========================================
# REPORT CREATION & FETCHING
# ==========================================

def _generate_report_code(db: Session) -> str:
    """Genera un código amigable ej. REP-2026-0001"""
    year = datetime.now().year
    
    # Contar cuántos reportes van este año para el autonumérico
    # Forma rápida (no perfecta para concurrencia masiva, pero funciona para este MVP)
    count = db.query(models.Report).filter(
        models.Report.created_at >= datetime(year, 1, 1)
    ).count()
    
    return f"REP-{year}-{(count + 1):04d}"

def create_report(db: Session, report_in: schemas.ReportCreate, current_user_id: int):
    # 1. Crear el Reporte Base
    report_code = _generate_report_code(db)
    new_report = models.Report(
        report_code=report_code,
        title=report_in.title,
        description=report_in.description,
        category_id=report_in.category_id,
        student_id=current_user_id,
        status=models.ReportStatus.PENDING
    )
    db.add(new_report)
    db.commit()
    db.refresh(new_report)

    # 2. Crear la Ubicación asociada (1:1)
    loc_data = report_in.location.model_dump()
    new_location = models.Location(report_id=new_report.id, **loc_data)
    db.add(new_location)
    
    # 3. Primer registro en Status History (Auditoría)
    history = models.StatusHistory(
        report_id=new_report.id,
        previous_status=None,
        new_status=models.ReportStatus.PENDING,
        changed_by_user_id=current_user_id,
        comment="Reporte creado inicialmente."
    )
    db.add(history)
    
    db.commit()
    db.refresh(new_report)
    return new_report

def get_reports(db: Session, skip: int = 0, limit: int = 100, status: str = None, student_id: int = None,
                search: str = None, category_id: int = None, responsible_id: int = None,
                date_from: str = None, date_to: str = None, sort_by: str = None, sort_order: str = 'desc'):
    from sqlalchemy import or_, desc, asc
    from src.modules.auth.models import User
    from src.modules.reports.models import TicketAssignment
    
    query = db.query(models.Report)
    
    if status:
        query = query.filter(models.Report.status == status)
    if student_id:
        query = query.filter(models.Report.student_id == student_id)
        
    if category_id:
        query = query.filter(models.Report.category_id == category_id)
        
    if search:
        search_term = f"%{search}%"
        query = query.outerjoin(User, models.Report.student_id == User.id).filter(
            or_(
                models.Report.title.ilike(search_term),
                models.Report.report_code.ilike(search_term),
                User.first_name.ilike(search_term),
                User.last_name.ilike(search_term)
            )
        )
        
    if date_from:
        query = query.filter(models.Report.created_at >= date_from)
    if date_to:
        query = query.filter(models.Report.created_at <= date_to)
        
    if responsible_id:
        query = query.join(TicketAssignment, models.Report.id == TicketAssignment.report_id).filter(
            TicketAssignment.staff_profile_id == responsible_id,
            TicketAssignment.is_active == True
        )
        
    total = query.count()
    
    if sort_by == 'priority_score':
        order_col = models.Report.priority_score
    elif sort_by == 'status':
        order_col = models.Report.status
    elif sort_by == 'report_code':
        order_col = models.Report.report_code
    else:
        order_col = models.Report.created_at
        
    if sort_order == 'asc':
        query = query.order_by(asc(order_col))
    else:
        if sort_by == 'priority_score':
            query = query.order_by(desc(order_col).nulls_last())
        else:
            query = query.order_by(desc(order_col))
        
    reports = query.offset(skip).limit(limit).all()
    
    for r in reports:
        if r.student:
            r.student_name = f"{r.student.first_name} {r.student.last_name}".strip()
        if r.evidences:
            r.evidence_url = r.evidences[0].file_url
            
    return {"items": reports, "total": total}

def get_technician_reports(db: Session, user_id: int):
    """Obtiene los reportes asignados al técnico (a través de su StaffProfile)."""
    from src.modules.admin.models import StaffProfile
    
    # Buscar el perfil del técnico
    staff = db.query(StaffProfile).filter(StaffProfile.user_id == user_id).first()
    if not staff:
        return []
    
    # Buscar asignaciones activas de este técnico
    active_assignments = db.query(models.TicketAssignment).filter(
        models.TicketAssignment.staff_profile_id == staff.id,
        models.TicketAssignment.is_active == True
    ).all()
    
    report_ids = [a.report_id for a in active_assignments]
    if not report_ids:
        return []
    
    return db.query(models.Report).filter(
        models.Report.id.in_(report_ids)
    ).order_by(models.Report.created_at.desc()).all()


def get_report_detail(db: Session, report_id: int):
    report = db.query(models.Report).filter(models.Report.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Reporte no encontrado")
    
    # Enriquecer el student_name
    if report.student:
        report.student_name = f"{report.student.first_name} {report.student.last_name}".strip()
    
    # Enriquecer status_history con nombre del usuario que hizo el cambio
    for entry in report.status_history:
        user = db.query(User).filter(User.id == entry.changed_by_user_id).first()
        if user:
            entry.changed_by_user_name = f"{user.first_name} {user.last_name}".strip()
            
    # Enriquecer assignments con el nombre del técnico
    from src.modules.admin.models import StaffProfile
    for assignment in report.assignments:
        staff = db.query(StaffProfile).filter(StaffProfile.id == assignment.staff_profile_id).first()
        if staff and staff.user:
            assignment.staff_name = f"{staff.user.first_name} {staff.user.last_name}".strip()
    
    return report

# ==========================================
# EVIDENCES (FILE UPLOAD)
# ==========================================
import urllib.request
import urllib.parse
import json
import base64

def upload_evidence(db: Session, report_id: int, file: UploadFile, current_user_id: int):
    # Validar que el reporte existe
    report = db.query(models.Report).filter(models.Report.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Reporte no encontrado")
    
    file_bytes = file.file.read()
    
    # IMGBB API (Integración MVP)
    IMGBB_API_KEY = os.getenv("IMGBB_API_KEY", "b40de921c83cce28eb444855ad3bc0fa") # Llave pública de testing MVP
    
    try:
        # Codificamos la imagen a base64
        b64_image = base64.b64encode(file_bytes).decode('utf-8')
        
        url = "https://api.imgbb.com/1/upload"
        data = urllib.parse.urlencode({
            'key': IMGBB_API_KEY,
            'image': b64_image
        }).encode('utf-8')
        
        req = urllib.request.Request(url, data=data)
        with urllib.request.urlopen(req) as response:
            result = json.loads(response.read().decode('utf-8'))
            
            if result.get("success"):
                db_file_url = result["data"]["url"]
            else:
                raise Exception("ImgBB Falló")
                
    except Exception as e:
        # Fallback a Local Storage si falla la nube
        file_ext = os.path.splitext(file.filename)[1]
        unique_filename = f"{uuid.uuid4()}{file_ext}"
        date_path = datetime.now().strftime("%Y/%m")
        full_dir = os.path.join(UPLOAD_DIR, date_path)
        os.makedirs(full_dir, exist_ok=True)
        
        file_path = os.path.join(full_dir, unique_filename)
        with open(file_path, "wb") as buffer:
            buffer.write(file_bytes)
        
        db_file_url = f"/uploads/{date_path}/{unique_filename}"
    
    new_evidence = models.Evidence(
        report_id=report_id,
        file_url=db_file_url,
        file_name=file.filename,
        mime_type=file.content_type,
        file_size_bytes=len(file_bytes)
    )
    db.add(new_evidence)
    
    report.has_evidence = True
    db.add(report)
    
    db.commit()
    db.refresh(new_evidence)
    return new_evidence

# ==========================================
# LIFE CYCLE (STATE MACHINE & ASSIGNMENTS)
# ==========================================

def assign_ticket(db: Session, report_id: int, staff_profile_id: int, admin_user_id: int):
    report = db.query(models.Report).filter(models.Report.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Reporte no encontrado")
        
    from src.modules.admin.models import StaffProfile
    staff = db.query(StaffProfile).filter(StaffProfile.id == staff_profile_id).first()
    staff_name = f"{staff.user.first_name} {staff.user.last_name}" if staff and staff.user else "un técnico"

    # Inactivamos asignaciones anteriores
    db.query(models.TicketAssignment).filter(
        models.TicketAssignment.report_id == report_id,
        models.TicketAssignment.is_active == True
    ).update({"is_active": False})
    
    # Generamos la nueva asignación
    assignment = models.TicketAssignment(
        report_id=report_id,
        staff_profile_id=staff_profile_id,
        assigned_by_user_id=admin_user_id,
        is_active=True
    )
    db.add(assignment)

    # Registro en el historial para mostrarlo en el ciclo de vida
    history = models.StatusHistory(
        report_id=report_id,
        previous_status=report.status,
        new_status=report.status,
        changed_by_user_id=admin_user_id,
        comment=f"El reporte ha sido asignado al técnico: {staff_name}.",
        is_internal=False
    )
    db.add(history)
    
    report.updated_at = func.now()
    db.add(report)

    db.commit()
    db.refresh(assignment)
    return assignment

def update_report_status(db: Session, report_id: int, new_status: str, user_id: int, comment: str = None, is_internal: bool = False):
    report = db.query(models.Report).filter(models.Report.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Reporte no encontrado")
        
    old_status = report.status
    report.status = new_status
    report.updated_at = func.now()
    
    history = models.StatusHistory(
        report_id=report_id,
        previous_status=old_status,
        new_status=new_status,
        changed_by_user_id=user_id,
        comment=comment,
        is_internal=is_internal
    )
    
    db.add(report)
    db.add(history)
    db.commit()
    db.refresh(report)
    return report

def add_comment(db: Session, report_id: int, user_id: int, comment: str, is_internal: bool = False):
    """Agrega un comentario a la línea de vida SIN cambiar el estado del caso."""
    report = db.query(models.Report).filter(models.Report.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Reporte no encontrado")
    
    history = models.StatusHistory(
        report_id=report_id,
        previous_status=report.status,
        new_status=report.status,  # Mismo estado - solo es un comentario
        changed_by_user_id=user_id,
        comment=comment,
        is_internal=is_internal
    )
    db.add(history)
    
    report.updated_at = func.now()
    db.add(report)
    
    db.commit()
    db.refresh(report)
    return report

def resolve_report(db: Session, report_id: int, resolution_desc: str, technician_staff_id: int, current_user_id: int):
    report = db.query(models.Report).filter(models.Report.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Reporte no encontrado")
        
    # Bitácora técnica
    resolution = models.ResolutionLog(
        report_id=report_id,
        technician_staff_id=technician_staff_id,
        intervention_description=resolution_desc
    )
    db.add(resolution)
    
    # Cambiamos estado
    update_report_status(db, report_id, new_status=models.ReportStatus.RESOLVED, user_id=current_user_id, comment=resolution_desc)
    
    # Cerramos el timer
    report.resolved_at = func.now()
    db.add(report)
    db.commit()
    
    return resolution
