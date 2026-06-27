from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from . import models, schemas

# ==========================================
# SERVICIOS PARA TECHNICAL AREAS
# ==========================================
def get_technical_areas(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.TechnicalArea).offset(skip).limit(limit).all()

def create_technical_area(db: Session, area: schemas.TechnicalAreaCreate):
    db_area = db.query(models.TechnicalArea).filter(models.TechnicalArea.name == area.name).first()
    if db_area:
        raise HTTPException(status_code=400, detail="El Área Técnica ya existe.")
    
    new_area = models.TechnicalArea(**area.model_dump())
    db.add(new_area)
    db.commit()
    db.refresh(new_area)
    return new_area

def update_technical_area(db: Session, area_id: int, area_update: schemas.TechnicalAreaCreate):
    db_area = db.query(models.TechnicalArea).filter(models.TechnicalArea.id == area_id).first()
    if not db_area:
        raise HTTPException(status_code=404, detail="Área Técnica no encontrada.")
    
    for var, value in vars(area_update).items():
        setattr(db_area, var, value) if value is not None else None

    db.add(db_area)
    db.commit()
    db.refresh(db_area)
    return db_area

# ==========================================
# SERVICIOS PARA INCIDENT CATEGORIES
# ==========================================
def get_categories(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.IncidentCategory).offset(skip).limit(limit).all()

def create_category(db: Session, category: schemas.IncidentCategoryCreate):
    # Validar que el area técnica exista
    area = db.query(models.TechnicalArea).filter(models.TechnicalArea.id == category.technical_area_id).first()
    if not area:
        raise HTTPException(status_code=404, detail="El Área Técnica provista no existe.")
        
    db_category = db.query(models.IncidentCategory).filter(models.IncidentCategory.name == category.name).first()
    if db_category:
        raise HTTPException(status_code=400, detail="La Categoría ya existe.")
        
    new_category = models.IncidentCategory(**category.model_dump())
    db.add(new_category)
    db.commit()
    db.refresh(new_category)
    return new_category

def update_category(db: Session, category_id: int, category_update: schemas.IncidentCategoryCreate):
    db_cat = db.query(models.IncidentCategory).filter(models.IncidentCategory.id == category_id).first()
    if not db_cat:
        raise HTTPException(status_code=404, detail="Categoría no encontrada.")
    
    for var, value in vars(category_update).items():
        setattr(db_cat, var, value) if value is not None else None

    db.add(db_cat)
    db.commit()
    db.refresh(db_cat)
    return db_cat

# ==========================================
# SERVICIOS PARA NUEVOS CATÁLOGOS DINÁMICOS
# ==========================================
def get_subcategories(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.IncidentSubcategory).offset(skip).limit(limit).all()

def create_subcategory(db: Session, subcategory: schemas.IncidentSubcategoryCreate):
    new_sub = models.IncidentSubcategory(**subcategory.model_dump())
    db.add(new_sub)
    db.commit()
    db.refresh(new_sub)
    return new_sub

def update_subcategory(db: Session, subcategory_id: int, sub_update: schemas.IncidentSubcategoryCreate):
    db_sub = db.query(models.IncidentSubcategory).filter(models.IncidentSubcategory.id == subcategory_id).first()
    if not db_sub:
        raise HTTPException(status_code=404, detail="Subcategoría no encontrada.")
    for var, value in vars(sub_update).items():
        if value is not None: setattr(db_sub, var, value)
    db.add(db_sub)
    db.commit()
    db.refresh(db_sub)
    return db_sub

def get_campuses(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Campus).offset(skip).limit(limit).all()

def create_campus(db: Session, campus: schemas.CampusCreate):
    new_campus = models.Campus(**campus.model_dump())
    db.add(new_campus)
    db.commit()
    db.refresh(new_campus)
    return new_campus

def update_campus(db: Session, campus_id: int, campus_update: schemas.CampusCreate):
    db_campus = db.query(models.Campus).filter(models.Campus.id == campus_id).first()
    if not db_campus:
        raise HTTPException(status_code=404, detail="Sede no encontrada.")
    for var, value in vars(campus_update).items():
        if value is not None: setattr(db_campus, var, value)
    db.add(db_campus)
    db.commit()
    db.refresh(db_campus)
    return db_campus

def get_floors(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.BuildingFloor).offset(skip).limit(limit).all()

def create_floor(db: Session, floor: schemas.BuildingFloorCreate):
    new_floor = models.BuildingFloor(**floor.model_dump())
    db.add(new_floor)
    db.commit()
    db.refresh(new_floor)
    return new_floor

def update_floor(db: Session, floor_id: int, floor_update: schemas.BuildingFloorCreate):
    db_floor = db.query(models.BuildingFloor).filter(models.BuildingFloor.id == floor_id).first()
    if not db_floor:
        raise HTTPException(status_code=404, detail="Piso no encontrado.")
    for var, value in vars(floor_update).items():
        if value is not None: setattr(db_floor, var, value)
    db.add(db_floor)
    db.commit()
    db.refresh(db_floor)
    return db_floor

def get_spaces(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.RoomSpace).offset(skip).limit(limit).all()

def create_space(db: Session, space: schemas.RoomSpaceCreate):
    new_space = models.RoomSpace(**space.model_dump())
    db.add(new_space)
    db.commit()
    db.refresh(new_space)
    return new_space

def update_space(db: Session, space_id: int, space_update: schemas.RoomSpaceCreate):
    db_space = db.query(models.RoomSpace).filter(models.RoomSpace.id == space_id).first()
    if not db_space:
        raise HTTPException(status_code=404, detail="Espacio no encontrado.")
    for var, value in vars(space_update).items():
        if value is not None: setattr(db_space, var, value)
    db.add(db_space)
    db.commit()
    db.refresh(db_space)
    return db_space

# ==========================================
# SERVICIOS PARA STAFF PROFILES
# ==========================================
def get_staff_profiles(db: Session, skip: int = 0, limit: int = 100):
    from sqlalchemy.orm import joinedload
    profiles = db.query(models.StaffProfile).options(
        joinedload(models.StaffProfile.user),
        joinedload(models.StaffProfile.technical_area)
    ).offset(skip).limit(limit).all()
    
    # Enriquecer con nombres legibles
    result = []
    for p in profiles:
        data = schemas.StaffProfileResponse.model_validate(p)
        if p.user:
            data.user_name = f"{p.user.first_name} {p.user.last_name}"
            data.user_email = p.user.email
        if p.technical_area:
            data.area_name = p.technical_area.name
        result.append(data)
    return result

def create_staff_profile(db: Session, profile: schemas.StaffProfileCreate):
    from src.modules.auth.models import User
    # Verificar que el usuario exista
    user = db.query(User).filter(User.id == profile.user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="El usuario no existe.")
    
    # Verificar que no tenga ya un perfil
    existing = db.query(models.StaffProfile).filter(models.StaffProfile.user_id == profile.user_id).first()
    if existing:
        raise HTTPException(status_code=400, detail="El usuario ya tiene un perfil técnico asignado.")
    
    # Verificar que el área técnica exista
    area = db.query(models.TechnicalArea).filter(models.TechnicalArea.id == profile.technical_area_id).first()
    if not area:
        raise HTTPException(status_code=404, detail="El Área Técnica no existe.")
    
    profile_data = profile.model_dump()
    if 'is_available' not in profile_data or profile_data['is_available'] is None:
        profile_data['is_available'] = True

    new_profile = models.StaffProfile(
        **profile_data,
        is_active=True
    )
    db.add(new_profile)
    db.commit()
    db.refresh(new_profile)
    return new_profile

def update_staff_profile(db: Session, profile_id: int, profile_update: schemas.StaffProfileUpdate):
    db_profile = db.query(models.StaffProfile).filter(models.StaffProfile.id == profile_id).first()
    if not db_profile:
        raise HTTPException(status_code=404, detail="Perfil técnico no encontrado.")
    
    update_data = profile_update.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        if value is not None:
            setattr(db_profile, key, value)
    
    db.add(db_profile)
    db.commit()
    db.refresh(db_profile)
    return db_profile

def get_all_users(db: Session):
    """Lista todos los usuarios del sistema para el selector del formulario de Staff"""
    from src.modules.auth.models import User
    return db.query(User).all()

# ==========================================
# SERVICIOS PARA ROLES
# ==========================================
def get_roles(db: Session, skip: int = 0, limit: int = 100):
    """Lista todos los roles del sistema"""
    from src.modules.auth.models import Role
    return db.query(Role).offset(skip).limit(limit).all()

# ==========================================
# SERVICIOS PARA USUARIOS
# ==========================================
def get_users(db: Session, skip: int = 0, limit: int = 100, search: str = None, role_id: int = None, is_active: bool = None):
    """Lista usuarios con filtros opcionales"""
    from src.modules.auth.models import User
    query = db.query(User)
    
    if search:
        query = query.filter(
            User.first_name.ilike(f"%{search}%") |
            User.last_name.ilike(f"%{search}%") |
            User.email.ilike(f"%{search}%")
        )
    
    if role_id:
        query = query.filter(User.role_id == role_id)
    
    if is_active is not None:
        query = query.filter(User.is_active == is_active)
    
    return query.offset(skip).limit(limit).all()

def create_user(db: Session, user: schemas.UserCreate):
    """Crea un nuevo usuario"""
    from src.modules.auth.models import User
    from src.core.security import get_password_hash
    
    # Verificar que el email no exista
    existing_user = db.query(User).filter(User.email == user.email).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="El email ya está registrado.")
    
    # Verificar que el rol exista
    from src.modules.auth.models import Role
    role = db.query(Role).filter(Role.id == user.role_id).first()
    if not role:
        raise HTTPException(status_code=404, detail="El rol especificado no existe.")
    
    # Crear usuario con contraseña hasheada
    hashed_password = get_password_hash(user.password)
    db_user = User(
        first_name=user.first_name,
        last_name=user.last_name,
        email=user.email,
        password_hash=hashed_password,
        role_id=user.role_id,
        is_active=user.is_active
    )
    
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

def update_user(db: Session, user_id: int, user_update: schemas.UserUpdate):
    """Actualiza un usuario existente"""
    from src.modules.auth.models import User
    from src.core.security import get_password_hash
    
    db_user = db.query(User).filter(User.id == user_id).first()
    if not db_user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado.")
    
    update_data = user_update.model_dump(exclude_unset=True)
    
    # Si se actualiza el email, verificar que no exista
    if 'email' in update_data:
        existing_user = db.query(User).filter(User.email == update_data['email'], User.id != user_id).first()
        if existing_user:
            raise HTTPException(status_code=400, detail="El email ya está registrado.")
    
    # Si se actualiza el rol, verificar que exista
    if 'role_id' in update_data:
        from src.modules.auth.models import Role
        role = db.query(Role).filter(Role.id == update_data['role_id']).first()
        if not role:
            raise HTTPException(status_code=404, detail="El rol especificado no existe.")
    
    # Si se actualiza la contraseña, hashearla
    if 'password' in update_data and update_data['password']:
        update_data['password_hash'] = get_password_hash(update_data['password'])
        del update_data['password']
    
    for key, value in update_data.items():
        setattr(db_user, key, value)
    
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

def delete_user(db: Session, user_id: int):
    """Elimina un usuario"""
    from src.modules.auth.models import User
    
    db_user = db.query(User).filter(User.id == user_id).first()
    if not db_user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado.")
    
    db.delete(db_user)
    db.commit()
    return {"message": "Usuario eliminado correctamente"}

