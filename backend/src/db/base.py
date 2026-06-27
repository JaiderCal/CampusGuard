from sqlalchemy.orm import declarative_base

# Clase base para que todos nuestros modelos de datos hereden de ella
# Esto es vital para que Alembic detecte nuestras tablas automáticamente
Base = declarative_base()

# Importar todos los modelos para asegurar que el registro de mapeo esté completo
# y evitar errores de 'class not found' en relaciones entre módulos.
from src.modules.auth import models as auth_models
from src.modules.admin import models as admin_models
from src.modules.reports import models as reports_models
