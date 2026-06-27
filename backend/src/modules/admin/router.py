from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from typing import List

from src.db.database import get_db
from src.modules.auth.models import User
from src.modules.auth.service import require_admin_role, require_admin_or_staff
from . import schemas, service

# Dependencia base: Administradores y Staff pueden leer datos básicos
router = APIRouter(dependencies=[Depends(require_admin_or_staff)])

# ==========================================
# ENDPOINTS PARA TECHNICAL AREAS
# ==========================================
@router.get("/areas", response_model=List[schemas.TechnicalAreaResponse])
def read_areas(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """Retorna todas las áreas técnicas"""
    return service.get_technical_areas(db, skip=skip, limit=limit)

@router.post("/areas", response_model=schemas.TechnicalAreaResponse, status_code=status.HTTP_201_CREATED, dependencies=[Depends(require_admin_role)])
def create_area(area: schemas.TechnicalAreaCreate, db: Session = Depends(get_db)):
    """Crea una nueva área técnica"""
    return service.create_technical_area(db=db, area=area)

@router.patch("/areas/{area_id}", response_model=schemas.TechnicalAreaResponse, dependencies=[Depends(require_admin_role)])
def update_area(area_id: int, area: schemas.TechnicalAreaCreate, db: Session = Depends(get_db)):
    """Actualiza una área técnica (por ejemplo, para desactivarla)"""
    return service.update_technical_area(db=db, area_id=area_id, area_update=area)

# ==========================================
# ENDPOINTS PARA INCIDENT CATEGORIES
# ==========================================
@router.get("/categories", response_model=List[schemas.IncidentCategoryResponse])
def read_categories(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """Retorna todas las categorías de incidentes"""
    return service.get_categories(db, skip=skip, limit=limit)

@router.post("/categories", response_model=schemas.IncidentCategoryResponse, status_code=status.HTTP_201_CREATED, dependencies=[Depends(require_admin_role)])
def create_category(category: schemas.IncidentCategoryCreate, db: Session = Depends(get_db)):
    """Crea una nueva categoría de incidente (vinculada a un área técnica)"""
    return service.create_category(db=db, category=category)

@router.patch("/categories/{category_id}", response_model=schemas.IncidentCategoryResponse, dependencies=[Depends(require_admin_role)])
def update_category(category_id: int, category: schemas.IncidentCategoryCreate, db: Session = Depends(get_db)):
    """Actualiza una categoría de incidente (por ejemplo, para desactivarla)"""
    return service.update_category(db=db, category_id=category_id, category_update=category)

# ==========================================
# ENDPOINTS PARA NUEVOS CATÁLOGOS DINÁMICOS
# ==========================================
@router.get("/subcategories", response_model=List[schemas.IncidentSubcategoryResponse])
def read_subcategories(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return service.get_subcategories(db, skip=skip, limit=limit)

@router.post("/subcategories", response_model=schemas.IncidentSubcategoryResponse, status_code=status.HTTP_201_CREATED, dependencies=[Depends(require_admin_role)])
def create_subcategory(subcategory: schemas.IncidentSubcategoryCreate, db: Session = Depends(get_db)):
    return service.create_subcategory(db=db, subcategory=subcategory)

@router.patch("/subcategories/{subcategory_id}", response_model=schemas.IncidentSubcategoryResponse, dependencies=[Depends(require_admin_role)])
def update_subcategory(subcategory_id: int, subcategory: schemas.IncidentSubcategoryCreate, db: Session = Depends(get_db)):
    return service.update_subcategory(db=db, subcategory_id=subcategory_id, sub_update=subcategory)

@router.get("/campuses", response_model=List[schemas.CampusResponse])
def read_campuses(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return service.get_campuses(db, skip=skip, limit=limit)

@router.post("/campuses", response_model=schemas.CampusResponse, status_code=status.HTTP_201_CREATED, dependencies=[Depends(require_admin_role)])
def create_campus(campus: schemas.CampusCreate, db: Session = Depends(get_db)):
    return service.create_campus(db=db, campus=campus)

@router.patch("/campuses/{campus_id}", response_model=schemas.CampusResponse, dependencies=[Depends(require_admin_role)])
def update_campus(campus_id: int, campus: schemas.CampusCreate, db: Session = Depends(get_db)):
    return service.update_campus(db=db, campus_id=campus_id, campus_update=campus)

@router.get("/floors", response_model=List[schemas.BuildingFloorResponse])
def read_floors(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return service.get_floors(db, skip=skip, limit=limit)

@router.post("/floors", response_model=schemas.BuildingFloorResponse, status_code=status.HTTP_201_CREATED, dependencies=[Depends(require_admin_role)])
def create_floor(floor: schemas.BuildingFloorCreate, db: Session = Depends(get_db)):
    return service.create_floor(db=db, floor=floor)

@router.patch("/floors/{floor_id}", response_model=schemas.BuildingFloorResponse, dependencies=[Depends(require_admin_role)])
def update_floor(floor_id: int, floor: schemas.BuildingFloorCreate, db: Session = Depends(get_db)):
    return service.update_floor(db=db, floor_id=floor_id, floor_update=floor)

@router.get("/spaces", response_model=List[schemas.RoomSpaceResponse])
def read_spaces(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return service.get_spaces(db, skip=skip, limit=limit)

@router.post("/spaces", response_model=schemas.RoomSpaceResponse, status_code=status.HTTP_201_CREATED, dependencies=[Depends(require_admin_role)])
def create_space(space: schemas.RoomSpaceCreate, db: Session = Depends(get_db)):
    return service.create_space(db=db, space=space)

@router.patch("/spaces/{space_id}", response_model=schemas.RoomSpaceResponse, dependencies=[Depends(require_admin_role)])
def update_space(space_id: int, space: schemas.RoomSpaceCreate, db: Session = Depends(get_db)):
    return service.update_space(db=db, space_id=space_id, space_update=space)

# ==========================================
# ENDPOINTS PARA STAFF PROFILES
# ==========================================
@router.get("/staff", response_model=List[schemas.StaffProfileResponse])
def read_staff(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """Lista todos los perfiles de técnicos con nombres de usuario y área"""
    return service.get_staff_profiles(db, skip=skip, limit=limit)

@router.post("/staff", response_model=schemas.StaffProfileResponse, status_code=status.HTTP_201_CREATED, dependencies=[Depends(require_admin_role)])
def create_staff(profile: schemas.StaffProfileCreate, db: Session = Depends(get_db)):
    """Asocia un perfil técnico a un usuario del sistema"""
    return service.create_staff_profile(db=db, profile=profile)

@router.patch("/staff/{profile_id}", response_model=schemas.StaffProfileResponse, dependencies=[Depends(require_admin_role)])
def update_staff(profile_id: int, profile_update: schemas.StaffProfileUpdate, db: Session = Depends(get_db)):
    """Actualiza un perfil técnico (cargo, disponibilidad, área, estado)"""
    return service.update_staff_profile(db=db, profile_id=profile_id, profile_update=profile_update)

# ==========================================
# ENDPOINTS PARA ROLES
# ==========================================
@router.get("/roles", response_model=List[schemas.RoleResponse])
def read_roles(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """Retorna todos los roles del sistema"""
    return service.get_roles(db, skip=skip, limit=limit)

# ==========================================
# ENDPOINTS PARA USUARIOS
# ==========================================
@router.get("/users", response_model=List[schemas.UserResponse], dependencies=[Depends(require_admin_role)])
def read_users(skip: int = 0, limit: int = 100, search: str = None, role_id: int = None, is_active: bool = None, db: Session = Depends(get_db)):
    """Lista usuarios con filtros opcionales"""
    return service.get_users(db, skip=skip, limit=limit, search=search, role_id=role_id, is_active=is_active)

@router.post("/users", response_model=schemas.UserResponse, status_code=status.HTTP_201_CREATED, dependencies=[Depends(require_admin_role)])
def create_user(user: schemas.UserCreate, db: Session = Depends(get_db)):
    """Crea un nuevo usuario"""
    return service.create_user(db=db, user=user)

@router.put("/users/{user_id}", response_model=schemas.UserResponse, dependencies=[Depends(require_admin_role)])
def update_user(user_id: int, user_update: schemas.UserUpdate, db: Session = Depends(get_db)):
    """Actualiza un usuario existente"""
    return service.update_user(db=db, user_id=user_id, user_update=user_update)

@router.patch("/users/{user_id}", response_model=schemas.UserResponse, dependencies=[Depends(require_admin_role)])
def patch_user(user_id: int, user_update: schemas.UserUpdate, db: Session = Depends(get_db)):
    """Actualiza parcialmente un usuario existente"""
    return service.update_user(db=db, user_id=user_id, user_update=user_update)

@router.delete("/users/{user_id}", dependencies=[Depends(require_admin_role)])
def delete_user(user_id: int, db: Session = Depends(get_db)):
    """Elimina un usuario"""
    return service.delete_user(db=db, user_id=user_id)

# ==========================================
# ENDPOINTS PARA LISTAR USUARIOS (Selector)
# ==========================================
@router.get("/users-selector", response_model=List[schemas.UserListItem], dependencies=[Depends(require_admin_role)])
def list_users(db: Session = Depends(get_db)):
    """Lista todos los usuarios para el selector de creación de perfiles de staff"""
    return service.get_all_users(db=db)
