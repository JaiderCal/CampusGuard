from sqlalchemy import Column, Integer, String, Boolean, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from src.db.base import Base

class TechnicalArea(Base):
    """Catálogo de las áreas de mantenimiento disponibles en la institución"""
    __tablename__ = "technical_areas"

    id = Column(Integer, primary_key=True, index=True) # SERIAL PRIMARY KEY
    name = Column(String(100), nullable=False, unique=True)
    description = Column(String(255), nullable=True)
    is_active = Column(Boolean, nullable=False, default=True)

    # Relaciones inversas
    categories = relationship("IncidentCategory", back_populates="technical_area")
    staff_profiles = relationship("StaffProfile", back_populates="technical_area")

class IncidentCategory(Base):
    """Clasificación de los tipos de incidentes reportables"""
    __tablename__ = "incident_categories"

    id = Column(Integer, primary_key=True, index=True) # SERIAL PRIMARY KEY
    name = Column(String(100), nullable=False, unique=True)
    description = Column(String(255), nullable=True)
    technical_area_id = Column(Integer, ForeignKey("technical_areas.id"), nullable=False)
    is_active = Column(Boolean, nullable=False, default=True)

    # Relaciones inversas
    technical_area = relationship("TechnicalArea", back_populates="categories")
    subcategories = relationship("IncidentSubcategory", back_populates="category")

class IncidentSubcategory(Base):
    """Subclasificación específica del incidente (ej. Hardware, Software)"""
    __tablename__ = "incident_subcategories"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    category_id = Column(Integer, ForeignKey("incident_categories.id"), nullable=False)
    is_active = Column(Boolean, nullable=False, default=True)

    category = relationship("IncidentCategory", back_populates="subcategories")

class Campus(Base):
    """Sedes principales de la institución"""
    __tablename__ = "campuses"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False, unique=True)
    is_active = Column(Boolean, nullable=False, default=True)

    floors = relationship("BuildingFloor", back_populates="campus")

class BuildingFloor(Base):
    """Pisos o Niveles dentro de una Sede"""
    __tablename__ = "building_floors"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    campus_id = Column(Integer, ForeignKey("campuses.id"), nullable=False)
    is_active = Column(Boolean, nullable=False, default=True)

    campus = relationship("Campus", back_populates="floors")
    spaces = relationship("RoomSpace", back_populates="floor")

class RoomSpace(Base):
    """Salones o espacios específicos dentro de un Piso"""
    __tablename__ = "room_spaces"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    floor_id = Column(Integer, ForeignKey("building_floors.id"), nullable=False)
    is_active = Column(Boolean, nullable=False, default=True)

    floor = relationship("BuildingFloor", back_populates="spaces")

class StaffProfile(Base):
    """Perfil extendido para usuarios con rol TECHNICIAN (Relación 1:1 con users)"""
    __tablename__ = "staff_profiles"

    # UUID lo manejaremos genéricamente con Integer para simplicidad, a menos que requiramos UUID universal.
    # El PDF Architecture dice "id UUID PRIMARY KEY DEFAULT gen_random_uuid()"
    # Importante: Como `users` model está usando `Integer` en `auth/models.py`, mantendremos coherencia y usaremos Integer autoincremental
    # para evitar problemas de tipos de llaves foráneas. (En HU iniciales `auth/models.py` dictamina la pauta).
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, unique=True)
    technical_area_id = Column(Integer, ForeignKey("technical_areas.id"), nullable=False)
    is_active = Column(Boolean, nullable=False, default=True)
    position = Column(String(150), nullable=False)
    is_available = Column(Boolean, nullable=False, default=True)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    # Relaciones
    # Nota: User se resuelve mediante el mapeo global en src.db.base
    user = relationship("User")
    technical_area = relationship("TechnicalArea", back_populates="staff_profiles")
