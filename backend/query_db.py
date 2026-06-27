import os
from sqlalchemy import create_engine
from sqlalchemy.sql import text

# Cargar .env de backend
env_path = os.path.join(os.path.dirname(__file__), '.env')
with open(env_path) as f:
    for line in f:
        if line.startswith('DATABASE_URL'):
            db_url = line.split('=', 1)[1].strip()

engine = create_engine(db_url)
with engine.connect() as conn:
    result = conn.execute(text("SELECT id, name, is_active FROM technical_areas"))
    print([dict(row._mapping) for row in result])
