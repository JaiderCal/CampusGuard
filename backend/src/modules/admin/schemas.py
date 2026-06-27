from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

# ==========================================
# ESQUEMAS PARA TECHNICAL AREAS
# ==========================================
class TechnicalAreaBase(BaseModel):
    name: str
    description: Optional[str] = None
    is_active: Optional[bool] = True

class TechnicalAreaCreate(TechnicalAreaBase):
    pass

class TechnicalAreaResponse(TechnicalAreaBase):
    id: int

    class Config:
        from_attributes = True

# ==========================================
# ESQUEMAS PARA INCIDENT CATEGORIES
# ==========================================
class IncidentCategoryBase(BaseModel):
    name: str
    description: Optional[str] = None
    technical_area_id: int
    is_active: Optional[bool] = True

class IncidentCategoryCreate(IncidentCategoryBase):
    pass

class IncidentCategoryResponse(IncidentCategoryBase):
    id: int

    class Config:
        from_attributes = True

# ==========================================
# ESQUEMAS PARA NUEVOS CATÁLOGOS DINÁMICOS
# ==========================================
class IncidentSubcategoryBase(BaseModel):
    name: str
    category_id: int
    is_active: Optional[bool] = True

class IncidentSubcategoryCreate(IncidentSubcategoryBase):
    pass

class IncidentSubcategoryResponse(IncidentSubcategoryBase):
    id: int
    class Config:
        from_attributes = True

class CampusBase(BaseModel):
    name: str
    is_active: Optional[bool] = True

class CampusCreate(CampusBase):
    pass

class CampusResponse(CampusBase):
    id: int
    class Config:
        from_attributes = True

class BuildingFloorBase(BaseModel):
    name: str
    campus_id: int
    is_active: Optional[bool] = True

class BuildingFloorCreate(BuildingFloorBase):
    pass

class BuildingFloorResponse(BuildingFloorBase):
    id: int
    class Config:
        from_attributes = True

class RoomSpaceBase(BaseModel):
    name: str
    floor_id: int
    is_active: Optional[bool] = True

class RoomSpaceCreate(RoomSpaceBase):
    pass

class RoomSpaceResponse(RoomSpaceBase):
    id: int
    class Config:
        from_attributes = True

# ==========================================
# ESQUEMAS PARA STAFF PROFILES
# ==========================================
class StaffProfileBase(BaseModel):
    user_id: int
    technical_area_id: int
    position: str
    is_available: Optional[bool] = True

class StaffProfileCreate(StaffProfileBase):
    pass

class StaffProfileUpdate(BaseModel):
    technical_area_id: Optional[int] = None
    position: Optional[str] = None
    is_available: Optional[bool] = None
    is_active: Optional[bool] = None

class StaffProfileResponse(StaffProfileBase):
    id: int
    is_active: bool = True
    user_name: Optional[str] = None
    user_email: Optional[str] = None
    area_name: Optional[str] = None
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

# ==========================================
# ESQUEMAS PARA ROLES
# ==========================================
class RoleBase(BaseModel):
    name: str
    description: Optional[str] = None
    is_active: Optional[bool] = True

class RoleResponse(RoleBase):
    id: int

    class Config:
        from_attributes = True

# ==========================================
# ESQUEMAS PARA USUARIOS
# ==========================================
class UserBase(BaseModel):
    first_name: str
    last_name: str
    email: str
    role_id: int
    is_active: Optional[bool] = True

class UserCreate(UserBase):
    password: str

class UserUpdate(BaseModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    email: Optional[str] = None
    password: Optional[str] = None
    role_id: Optional[int] = None
    is_active: Optional[bool] = None

class UserResponse(UserBase):
    id: int
    email_verified: bool
    created_at: datetime
    updated_at: Optional[datetime] = None
    last_login: Optional[datetime] = None

    class Config:
        from_attributes = True

# ==========================================
# ESQUEMAS PARA LISTAR USUARIOS (Selector)
# ==========================================
class UserListItem(BaseModel):
    id: int
    email: str
    first_name: str
    last_name: str
    role_id: int

    class Config:
        from_attributes = True
