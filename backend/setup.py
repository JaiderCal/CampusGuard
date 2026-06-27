"""
CampusGuard - Script de Setup Automatizado
==========================================
Este script configura la base de datos desde cero:
1. Verifica la conexión a PostgreSQL
2. Crea la base de datos si no existe
3. Ejecuta las migraciones de Alembic
4. Inserta los datos semilla (seed)

Uso:
    cd backend
    python setup.py

Requisitos previos:
    - PostgreSQL instalado y corriendo
    - Archivo .env configurado con DATABASE_URL
    - Dependencias instaladas (pip install -r requirements.txt)
"""
import os
import sys
import subprocess

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from dotenv import load_dotenv
load_dotenv()

def parse_database_url(url):
    """Extrae componentes de la URL de PostgreSQL."""
    # postgresql://user:password@host:port/dbname
    from urllib.parse import urlparse
    parsed = urlparse(url)
    return {
        "user": parsed.username,
        "password": parsed.password,
        "host": parsed.hostname,
        "port": parsed.port or 5432,
        "dbname": parsed.path.lstrip("/"),
    }

def check_database_exists(db_info):
    """Verifica si la base de datos existe."""
    from sqlalchemy import create_engine, text
    
    # Conectamos a la BD 'postgres' (siempre existe) para verificar
    admin_url = f"postgresql://{db_info['user']}:{db_info['password']}@{db_info['host']}:{db_info['port']}/postgres"
    engine = create_engine(admin_url, isolation_level="AUTOCOMMIT")
    
    with engine.connect() as conn:
        result = conn.execute(
            text("SELECT 1 FROM pg_database WHERE datname = :dbname"),
            {"dbname": db_info["dbname"]}
        )
        return result.fetchone() is not None

def create_database(db_info):
    """Crea la base de datos si no existe."""
    from sqlalchemy import create_engine, text
    
    admin_url = f"postgresql://{db_info['user']}:{db_info['password']}@{db_info['host']}:{db_info['port']}/postgres"
    engine = create_engine(admin_url, isolation_level="AUTOCOMMIT")
    
    with engine.connect() as conn:
        conn.execute(text(f"CREATE DATABASE {db_info['dbname']}"))
    
    print(f"     ✅ Base de datos '{db_info['dbname']}' creada exitosamente.")

def run_migrations():
    """Ejecuta alembic upgrade head."""
    result = subprocess.run(
        [sys.executable, "-m", "alembic", "upgrade", "head"],
        capture_output=True, text=True
    )
    if result.returncode != 0:
        print(f"     ❌ Error en migraciones:\n{result.stderr}")
        return False
    print("     ✅ Migraciones ejecutadas correctamente.")
    return True

def run_seed():
    """Ejecuta el seeder para datos iniciales."""
    result = subprocess.run(
        [sys.executable, "seed.py"],
        capture_output=True, text=True
    )
    if result.returncode != 0:
        print(f"     ⚠️  Error en seed:\n{result.stderr}")
        return False
    print("     ✅ Datos semilla insertados correctamente.")
    print(result.stdout)
    return True

def main():
    DATABASE_URL = os.getenv("DATABASE_URL")
    if not DATABASE_URL:
        print("❌ ERROR: No se encontró DATABASE_URL en el archivo .env")
        print("   Copia .env.example a .env y configura tus credenciales.")
        sys.exit(1)

    db_info = parse_database_url(DATABASE_URL)
    
    print("=" * 55)
    print("  🏛️  CampusGuard - Setup de Base de Datos")
    print("=" * 55)
    print(f"  Host: {db_info['host']}:{db_info['port']}")
    print(f"  Base de datos: {db_info['dbname']}")
    print(f"  Usuario: {db_info['user']}")
    print("=" * 55)
    
    # Paso 1: Verificar si la BD existe
    print("\n[1/3] Verificando base de datos...")
    try:
        exists = check_database_exists(db_info)
        if exists:
            print(f"     ℹ️  La base de datos '{db_info['dbname']}' ya existe.")
        else:
            print(f"     ⚠️  La base de datos '{db_info['dbname']}' no existe. Creándola...")
            create_database(db_info)
    except Exception as e:
        print(f"     ❌ No se pudo conectar a PostgreSQL: {e}")
        print("     Verifica que PostgreSQL esté corriendo y las credenciales sean correctas.")
        sys.exit(1)
    
    # Paso 2: Ejecutar migraciones
    print("\n[2/3] Ejecutando migraciones de Alembic...")
    if not run_migrations():
        print("\n❌ El setup falló en las migraciones. Revisa los errores anteriores.")
        sys.exit(1)
    
    # Paso 3: Seed
    print("\n[3/3] Insertando datos semilla...")
    run_seed()
    
    print("\n" + "=" * 55)
    print("  🎉 ¡Setup completado exitosamente!")
    print("=" * 55)
    print("  Puedes iniciar el servidor con:")
    print("    uvicorn src.main:app --reload")
    print("=" * 55)

if __name__ == "__main__":
    main()
