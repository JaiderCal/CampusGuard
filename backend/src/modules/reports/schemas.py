from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from src.modules.reports.models import ReportStatus

# ========================
# LOCATION
# ========================
class LocationBase(BaseModel):
    text_description: Optional[str] = None
    building: Optional[str] = None
    floor: Optional[str] = None
    room_or_zone: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None

class LocationCreate(LocationBase):
    pass

class LocationResponse(LocationBase):
    id: int
    report_id: int

    class Config:
        from_attributes = True

# ========================
# EVIDENCE
# ========================
class EvidenceResponse(BaseModel):
    id: int
    file_url: str
    file_name: str
    file_size_bytes: Optional[int] = None
    mime_type: Optional[str] = None
    uploaded_at: datetime

    class Config:
        from_attributes = True

# ========================
# STATUS HISTORY
# ========================
class StatusHistoryResponse(BaseModel):
    id: int
    previous_status: Optional[ReportStatus] = None
    new_status: ReportStatus
    changed_by_user_id: int
    changed_by_user_name: Optional[str] = None
    comment: Optional[str] = None
    is_internal: bool = False
    changed_at: datetime

    class Config:
        from_attributes = True

class ReportCommentCreate(BaseModel):
    comment: str
    is_internal: bool = False

# ========================
# ASSIGNMENTS
# ========================
class TicketAssignmentCreate(BaseModel):
    staff_profile_id: int

class TicketAssignmentResponse(BaseModel):
    id: int
    staff_profile_id: int
    staff_name: Optional[str] = None
    assigned_by_user_id: int
    assigned_at: datetime
    is_active: bool

    class Config:
        from_attributes = True

# ========================
# RESOLUTION
# ========================
class ResolutionLogCreate(BaseModel):
    intervention_description: str

class ResolutionLogResponse(BaseModel):
    id: int
    technician_staff_id: int
    intervention_description: str
    resolved_at: datetime

    class Config:
        from_attributes = True

# ========================
# REPORTS
# ========================
class ReportBase(BaseModel):
    title: str = Field(..., max_length=255)
    description: str
    category_id: int

class ReportCreate(ReportBase):
    location: LocationCreate  # Permite crear el reporte y su ubicación en un solo JSON request

class ReportResponse(ReportBase):
    """Esquema ligero para listas/grillas"""
    id: int
    report_code: str
    student_id: int
    student_name: Optional[str] = None
    status: ReportStatus
    has_evidence: bool
    evidence_url: Optional[str] = None
    created_at: datetime
    updated_at: Optional[datetime] = None
    resolved_at: Optional[datetime] = None
    assignments: List[TicketAssignmentResponse] = []

    class Config:
        from_attributes = True

class ReportDetailResponse(ReportResponse):
    """Esquema pesado para ver el detalle de un solo ticket"""
    location: Optional[LocationResponse] = None
    evidences: List[EvidenceResponse] = []
    assignments: List[TicketAssignmentResponse] = []
    status_history: List[StatusHistoryResponse] = []
    resolution_logs: List[ResolutionLogResponse] = []

    class Config:
        from_attributes = True

class ReportPaginatedResponse(BaseModel):
    items: List[ReportResponse]
    total: int
