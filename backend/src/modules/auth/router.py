from datetime import timedelta
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from typing import Any

from src.db.database import get_db
from src.core.security import create_access_token
from src.core.config import settings
from . import schemas, service, models

router = APIRouter()

@router.post("/register", response_model=schemas.UserResponse, status_code=status.HTTP_201_CREATED)
def register_user(
    user_in: schemas.UserCreate, 
    db: Session = Depends(get_db)
) -> Any:
    """
    Registra un nuevo usuario en el sistema.
    [Requiere enviar un objeto JSON coincidente con el esquema UserCreate]
    """
    return service.create_user(db=db, user=user_in)

@router.post("/login", response_model=schemas.Token)
def login_for_access_token(
    db: Session = Depends(get_db),
    # OAuth2PasswordRequestForm extrae username/password desde application/x-www-form-urlencoded
    form_data: OAuth2PasswordRequestForm = Depends()
) -> Any:
    """
    Autentica un usuario (Login) y devuelve un token JWT.
    Compatible de manera nativa con Swagger UI.
    """
    # Usamos form_data.username como si fuera el email dictado por la especificación OAuth2
    user = service.authenticate_user(db, email=form_data.username, password=form_data.password)
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Email o contraseña incorrectos",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Chequear si está desactivado
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Usuario inactivo, contacte a soporte."
        )

    # Generamos el Token
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        subject=user.email, expires_delta=access_token_expires
    )
    
    return {
        "access_token": access_token, 
        "token_type": "bearer"
    }

@router.get("/me", response_model=schemas.UserResponse)
def read_users_me(
    current_user: models.User = Depends(service.get_current_user)
) -> Any:
    """
    Ruta protegida por JWT. Evalúa el token enviado en la cabecera,
    y devuelve la información del usuario en sesión.
    """
    return current_user
