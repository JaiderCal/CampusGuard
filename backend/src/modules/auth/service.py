from sqlalchemy.orm import Session
from fastapi import HTTPException, status, Depends
from fastapi.security import OAuth2PasswordBearer
from jose import jwt, JWTError

from src.db.database import get_db
from src.core.security import get_password_hash, verify_password
from src.core.config import settings
from . import models, schemas

# Este esquema le indica a FastAPI y Swagger dónde está el endpoint de login
# Swagger lo utilizará automáticamente para el botón de "Authorize"
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login")

def get_user_by_email(db: Session, email: str):
    """Busca un usuario en la base de datos por su email"""
    return db.query(models.User).filter(models.User.email == email).first()

def create_user(db: Session, user: schemas.UserCreate):
    """Crea un usuario nuevo tras verificar que el email no exista y hasheando el password"""
    db_user = get_user_by_email(db, email=user.email)
    if db_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, 
            detail="El email ya se encuentra registrado."
        )
    
    # Transformamos la contraseña en un hash seguro
    hashed_password = get_password_hash(user.password)
    
    # Creamos la instancia del modelo SQLAlchemy (ORM)
    new_user = models.User(
        email=user.email,
        password_hash=hashed_password,
        first_name=user.first_name,
        last_name=user.last_name,
        role_id=user.role_id,
        is_active=user.is_active
    )
    
    # Guardamos en la base de datos
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    return new_user

def authenticate_user(db: Session, email: str, password: str):
    """Valida las credenciales (login) comparando los hashes"""
    user = get_user_by_email(db, email)
    if not user:
        return False
    # Verificamos si la contraseña coincide con el hash almacenado
    if not verify_password(password, user.password_hash):
        return False
    return user

def get_current_user(db: Session = Depends(get_db), token: str = Depends(oauth2_scheme)):
    """
    Dependencia de FastAPI. Extrae el JWT del Header 'Authorization: Bearer <token>',
    lo decodifica y devuelve el modelo del Usuario si es válido y no ha expirado.
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="No se pudieron validar las credenciales (Token inválido o expirado).",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    try:
        # Decodificamos el JWT con nuestra clave y algoritmo
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
        
    # Extraemos el usuario vivo de la base de datos
    user = get_user_by_email(db, email=email)
    if user is None:
        raise credentials_exception
        
    return user

def require_admin_role(current_user: models.User = Depends(get_current_user)):
    """
    Dependencia de FastAPI para proteger rutas exclusivas de Administrador.
    Verifica que el usuario actual tenga el rol de ADMIN (ID = 1).
    """
    if current_user.role_id != 1:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permisos insuficientes. Esta acción requiere rol de Administrador."
        )
    return current_user

def require_admin_or_staff(current_user: models.User = Depends(get_current_user)):
    """
    Permite acceso a Administradores (rol 1) y Personal de Staff (rol 2).
    """
    if current_user.role_id not in [1, 2]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permisos insuficientes. Esta acción requiere rol de Administrador o Staff."
        )
    return current_user
