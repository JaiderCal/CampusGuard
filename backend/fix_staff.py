import sys
import os

backend_path = r'c:\campusguard\backend'
if backend_path not in sys.path:
    sys.path.insert(0, backend_path)

from src.db.database import SessionLocal
from src.modules.admin.models import TechnicalArea, StaffProfile
from sqlalchemy import text

db = SessionLocal()

# 1. Asegurar que exista un Area
area = db.query(TechnicalArea).first()
if not area:
    area = TechnicalArea(name="Soporte Técnico MVP", description="Soporte")
    db.add(area)
    db.commit()
    db.refresh(area)

# 2. Asegurar que exista un Staff Profile con ID 1
staff = db.query(StaffProfile).filter_by(id=1).first()
if not staff:
    # SQL crudo para asegurar el ID 1
    db.execute(text("INSERT INTO staff_profiles (id, user_id, technical_area_id, is_active) VALUES (1, 1, :area_id, true) ON CONFLICT DO NOTHING"), {"area_id": area.id})
    db.commit()
    print("MOCK STAFF CREADO.")
else:
    print("MOCK STAFF YA EXISTE.")
