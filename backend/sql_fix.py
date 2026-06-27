import sys
sys.path.append('c:\\campusguard\\backend')
from src.db.database import engine
from sqlalchemy import text

try:
    with engine.connect() as con:
        con.execute(text("INSERT INTO staff_profiles (id, user_id, technical_area_id, is_active) VALUES (1, 1, 1, true) ON CONFLICT DO NOTHING;"))
        con.commit()
    print("STAFF PROFILE FIX EXITOSO")
except Exception as e:
    print("ERROR:", e)
