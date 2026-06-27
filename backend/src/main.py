from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os

from src.core.config import settings
from src.modules.auth.router import router as auth_router
from src.modules.admin.router import router as admin_router
from src.modules.reports.router import router as reports_router

app = FastAPI(
    title="CampusGuard API",
    description="Backend para el sistema CiRM CampusGuard",
    version="1.0.0"
)

@app.on_event("startup")
def on_startup():
    from src.db.database import engine
    from src.db.base import Base
    from sqlalchemy import text
    
    # 1. Crear las nuevas tablas si no existen (IncidentSubcategory, Campus, etc.)
    Base.metadata.create_all(bind=engine)
    
    # 2. Agregar la nueva columna a reports (si existe la tabla pero no la columna)
    try:
        with engine.begin() as conn:
            conn.execute(text("ALTER TABLE reports ADD COLUMN subcategory_name VARCHAR(100) NULL;"))
            print("Migración: Columna 'subcategory_name' añadida exitosamente.")
    except Exception as e:
        if "duplicate column name" in str(e).lower() or "already exists" in str(e).lower():
            pass # Ya existe
        else:
            print("Error en migración automática de columna:", e)

# Configuración de CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Registro de Rutas
app.include_router(auth_router, prefix="/api/v1/auth", tags=["Auth"])
app.include_router(admin_router, prefix="/api/v1/admin", tags=["Admin"])
app.include_router(reports_router, prefix="/api/v1/reports", tags=["Reports"])

# Servir archivos estáticos (Evidencias fotográficas locales)
os.makedirs("uploads", exist_ok=True)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

@app.get("/health")
def health_check():
    return {"status": "ok", "message": "CampusGuard API funcionando correctamente."}
