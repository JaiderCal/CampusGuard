import enum
from sqlalchemy import Column, Integer, String, Boolean, ForeignKey, DateTime, Float, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from src.db.base import Base

class ReportStatus(str, enum.Enum):
    PENDING = "PENDING"
    IN_PROCESS = "IN_PROCESS"
    PAUSED = "PAUSED"
    ESCALATED = "ESCALATED"
    RESOLVED = "RESOLVED"
    CLOSED = "CLOSED"

class Report(Base):
    __tablename__ = "reports"
    
    id = Column(Integer, primary_key=True, index=True)
    report_code = Column(String(50), unique=True, index=True) # Identificador único legible Ej. REP-2026-001
    title = Column(String(255), nullable=False)
    description = Column(String, nullable=False)
    
    # Llaves Foráneas Básicas
    category_id = Column(Integer, ForeignKey("incident_categories.id"), nullable=False)
    student_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    
    # Metadata del Reporte
    subcategory_name = Column(String(100), nullable=True) # Snapshot del texto de subcategoría
    status = Column(Enum(ReportStatus), default=ReportStatus.PENDING)
    priority_score = Column(Float, nullable=True) # Preparado para IA Semántica posterior
    ai_pending = Column(Boolean, default=True)
    manually_overridden = Column(Boolean, default=False)
    has_evidence = Column(Boolean, default=False)
    
    # Tiempos
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    resolved_at = Column(DateTime(timezone=True), nullable=True)

    # Relaciones SQLAlchemy
    # NO CREAMOS BACK_POPULATES HACIA users O categories POR SIMPLICIDAD (a menos que las incluyamos allá después)
    # Nota: User e IncidentCategory se resuelven por el mapeo en src.db.base
    category = relationship("IncidentCategory")
    student = relationship("User")
    
    location = relationship("Location", back_populates="report", uselist=False) # 1 a 1
    evidences = relationship("Evidence", back_populates="report")
    assignments = relationship("TicketAssignment", back_populates="report")
    status_history = relationship("StatusHistory", back_populates="report")
    resolution_logs = relationship("ResolutionLog", back_populates="report")


class Location(Base):
    __tablename__ = "locations"
    
    id = Column(Integer, primary_key=True, index=True)
    report_id = Column(Integer, ForeignKey("reports.id"), nullable=False, unique=True)
    
    text_description = Column(String(255), nullable=True)  # "Al lado de la cafetería"
    building = Column(String(100), nullable=True)          # "Edificio A"
    floor = Column(String(50), nullable=True)              # "Piso 2"
    room_or_zone = Column(String(100), nullable=True)      # "Salón A-201"
    
    latitude = Column(Float, nullable=True)                # En caso de integrar Google Maps
    longitude = Column(Float, nullable=True)

    report = relationship("Report", back_populates="location")


class Evidence(Base):
    __tablename__ = "evidences"
    
    id = Column(Integer, primary_key=True, index=True)
    report_id = Column(Integer, ForeignKey("reports.id"), nullable=False)
    
    file_url = Column(String(500), nullable=False) # Ruta relativa /uploads/file.png
    file_name = Column(String(255), nullable=False)
    file_size_bytes = Column(Integer, nullable=True)
    mime_type = Column(String(50), nullable=True)  # image/png, image/jpeg
    
    uploaded_at = Column(DateTime(timezone=True), server_default=func.now())

    report = relationship("Report", back_populates="evidences")


class TicketAssignment(Base):
    __tablename__ = "ticket_assignments"
    
    id = Column(Integer, primary_key=True, index=True)
    report_id = Column(Integer, ForeignKey("reports.id"), nullable=False)
    staff_profile_id = Column(Integer, ForeignKey("staff_profiles.id"), nullable=False)
    assigned_by_user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    
    assigned_at = Column(DateTime(timezone=True), server_default=func.now())
    is_active = Column(Boolean, default=True) # Saber si es la asignación actual o fue reasignado

    report = relationship("Report", back_populates="assignments")
    staff_profile = relationship("StaffProfile")
    assigned_by = relationship("User")


class StatusHistory(Base):
    """Tabla de auditoría para rastrear el ciclo de vida del reporte"""
    __tablename__ = "status_history"
    
    id = Column(Integer, primary_key=True, index=True)
    report_id = Column(Integer, ForeignKey("reports.id"), nullable=False)
    
    previous_status = Column(Enum(ReportStatus), nullable=True)
    new_status = Column(Enum(ReportStatus), nullable=False)
    changed_by_user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    
    comment = Column(String, nullable=True)
    is_internal = Column(Boolean, default=False)  # True = solo visible para admins/técnicos
    changed_at = Column(DateTime(timezone=True), server_default=func.now())

    report = relationship("Report", back_populates="status_history")
    changed_by = relationship("User")


class ResolutionLog(Base):
    """Bitácora ingresada por el Técnico cuando repara la falla"""
    __tablename__ = "resolution_logs"
    
    id = Column(Integer, primary_key=True, index=True)
    report_id = Column(Integer, ForeignKey("reports.id"), nullable=False)
    technician_staff_id = Column(Integer, ForeignKey("staff_profiles.id"), nullable=False)
    
    intervention_description = Column(String, nullable=False)
    resolved_at = Column(DateTime(timezone=True), server_default=func.now())

    report = relationship("Report", back_populates="resolution_logs")
    technician = relationship("StaffProfile")
