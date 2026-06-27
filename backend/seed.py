import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from src.db.database import SessionLocal, engine
from src.db.base import Base
from src.modules.auth.models import Role, User
from src.core.security import get_password_hash

def seed_db():
    # Asegurar que todas las tablas existan antes de seedear
    print("Creando tablas si no existen...")
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    
    try:
        # 1. Crear Roles basados en el Modelo ER original
        # Comúnmente en CiRM: ADMIN (Administrador), STAFF (Soporte/Personal), CITIZEN (Ciudadano)
        roles_data = [
            {"id": 1, "name": "ADMIN", "description": "Administrador total del sistema CampusGuard"},
            {"id": 2, "name": "STAFF", "description": "Personal resolutor del campus (mantenimiento, guardias)"},
            {"id": 3, "name": "CITIZEN", "description": "Usuario regular / Estudiante que reporta incidentes"}
        ]
        
        for r_data in roles_data:
            role = db.query(Role).filter(Role.name == r_data["name"]).first()
            if not role:
                new_role = Role(**r_data)
                db.add(new_role)
                print(f"-> Rol creado: {r_data['name']}")
        
        db.commit()

        # 2. Crear Usuarios de Prueba asociados a esos roles
        users = [
            {
                "email": "admin@campusguard.com",
                "password_hash": get_password_hash("admin123"),
                "first_name": "Super",
                "last_name": "Admin",
                "role_id": 1,
                "email_verified": True
            },
            {
                "email": "staff@campusguard.com",
                "password_hash": get_password_hash("staff123"),
                "first_name": "Juan",
                "last_name": "Mantenimiento",
                "role_id": 2,
                "email_verified": True
            },
            {
                "email": "citizen@campusguard.com",
                "password_hash": get_password_hash("citizen123"),
                "first_name": "Sofia",
                "last_name": "Estudiante",
                "role_id": 3,
                "email_verified": True
            }
        ]

        for u_data in users:
            user = db.query(User).filter(User.email == u_data["email"]).first()
            if not user:
                new_user = User(**u_data)
                db.add(new_user)
                print(f"-> Usuario creado: {u_data['email']}")
            else:
                user.first_name = u_data["first_name"]
                user.last_name = u_data["last_name"]
                print(f"-> Usuario actualizado: {u_data['email']}")
                
        db.commit()
        print("Done! Base de datos poblada ('seedeada') exitosamente.")

    except Exception as e:
        db.rollback()
        import traceback
        traceback.print_exc()
        print(f"Error al insertar datos: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    print("Iniciando inyección de datos de prueba...")
    seed_db()
