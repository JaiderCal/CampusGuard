from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from src.core.config import settings

# Configuración del Engine de PostgreSQL
# Si estás usando una DB diferente u opciones extras, puedes agregarlas aquí.
engine = create_engine(settings.DATABASE_URL, pool_pre_ping=True)

# Creador de sesiones de base de datos
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Dependencia para inyectar la sesión en los endpoints de FastAPI
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
