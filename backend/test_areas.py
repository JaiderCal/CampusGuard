import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from src.db.database import SessionLocal
from src.modules.admin.models import TechnicalArea

def test():
    db = SessionLocal()
    areas = db.query(TechnicalArea).all()
    for a in areas:
        print(f"ID: {a.id}, Name: {a.name}, Is Active: {a.is_active}")
    db.close()

if __name__ == "__main__":
    test()
