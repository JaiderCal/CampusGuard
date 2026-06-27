from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime

# ==========================================
# ESQUEMAS PARA TOKENS (JWT)
# ==========================================
class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"

class TokenPayload(BaseModel):
    # El payload que irá dentro del JWT
    sub: Optional[str] = None

# ==========================================
# ESQUEMAS PARA LOGIN
# ==========================================
class UserLogin(BaseModel):
    email: EmailStr
    password: str

# ==========================================
# ESQUEMAS PARA USUARIOS
# ==========================================
class UserBase(BaseModel):
    email: EmailStr
    first_name: str
    last_name: str
    is_active: Optional[bool] = True

class UserCreate(UserBase):
    password: str
    role_id: int

class UserUpdate(BaseModel):
    email: Optional[EmailStr] = None
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    password: Optional[str] = None
    is_active: Optional[bool] = None

# Esquema de salida (Response). Nunca devolvemos el password_hash
class UserResponse(UserBase):
    id: int
    role_id: int
    email_verified: bool
    created_at: datetime
    last_login: Optional[datetime] = None

    # Habilita que Pydantic lea directamente del modelo de SQLAlchemy
    class Config:
        from_attributes = True

# ==========================================
# ESQUEMAS PARA ROLES
# ==========================================
class RoleBase(BaseModel):
    name: str
    description: Optional[str] = None

class RoleResponse(RoleBase):
    id: int
    is_active: bool

    class Config:
        from_attributes = True
