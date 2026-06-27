# 🛡️ CampusGuard — CiRM System

<div align="center">

![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=for-the-badge&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-0.100+-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React-18+-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-5+-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-14+-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Alembic](https://img.shields.io/badge/Alembic-Migrations-6BA81E?style=for-the-badge&logo=sqlalchemy&logoColor=white)

</div>

---

## 📌 ¿Qué es un CiRM?

Un **CiRM (Citizen Relationship Management)** es un sistema de gestión de relaciones orientado a los ciudadanos o usuarios de una comunidad, adaptando la filosofía CRM del mundo empresarial al contexto público, institucional o académico.

En lugar de gestionar clientes, un CiRM gestiona **ciudadanos, estudiantes o miembros de una comunidad**, centralizando sus solicitudes, reportes, incidentes y comunicaciones en un único lugar. Su objetivo principal es mejorar la atención, la transparencia y la trazabilidad de cada interacción entre el usuario y la institución.

**CampusGuard** implementa este modelo en entornos universitarios o campus, funcionando como una plataforma centralizada para la gestión de seguridad, incidentes y comunicación entre los distintos actores del campus.

---

## ✨ Funcionalidades Principales

> Las siguientes funcionalidades representan el alcance general del sistema en su etapa actual.

- 📋 **Gestión de reportes e incidentes** — Los ciudadanos/estudiantes pueden registrar y hacer seguimiento de incidentes ocurridos en el campus.
- 👤 **Administración de usuarios y roles** — Control de acceso basado en roles (Administrador, Personal/Staff, Ciudadano).
- 🔔 **Seguimiento de solicitudes** — Trazabilidad completa del estado de cada reporte desde su creación hasta su resolución.
- 🔐 **Autenticación segura** — Sistema de login con manejo de sesiones y tokens seguros.
- 🗂️ **Panel de administración** — Vista centralizada para que el personal gestione, priorice y resuelva reportes.
- 📊 **Historial y auditoría** — Registro de actividades y cambios de estado para garantizar transparencia.
- 🌐 **API RESTful documentada** — Backend con documentación automática via Swagger/OpenAPI, lista para integraciones futuras.

---

## 🧰 Stack Tecnológico

| Capa                  | Tecnología             |
| --------------------- | ---------------------- |
| **Backend**           | FastAPI (Python 3.10+) |
| **Frontend**          | React 18 + Vite        |
| **Base de datos**     | PostgreSQL 14+         |
| **ORM & Migraciones** | SQLAlchemy + Alembic   |
| **Autenticación**     | JWT (JSON Web Tokens)  |
| **Documentación API** | Swagger / OpenAPI      |

---

## 🚀 Requisitos Previos

Asegúrate de tener instalado en tu sistema:

- **Node.js** v18 o superior
- **Python** 3.10 o superior
- **PostgreSQL** v14 o superior
- **npm** v9 o superior

---

## 🛠️ Instalación y Configuración Local

Sigue estos pasos en orden para levantar el proyecto desde cero.

---

### 1. Clonar el repositorio

```bash
git clone <URL_DEL_REPO>
cd CampusGuard
```

---

### 2. ⚙️ Backend (FastAPI)

```bash
cd backend
```

**Configura las variables de entorno** copiando el template y editando tus credenciales:

```bash
cp .env.example .env
```

Edita `.env` con tus datos de PostgreSQL:

```env
DATABASE_URL=postgresql://tu_usuario:tu_password@localhost:5432/campusguard
SECRET_KEY=una_clave_segura_aqui
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
BACKEND_CORS_ORIGINS=["http://localhost:5173", "http://localhost:3000"]
```

**Instala dependencias y configura la base de datos:**

```bash
# Crear y activar entorno virtual
python -m venv venv

# Windows:
.\venv\Scripts\activate
# Mac / Linux:
source venv/bin/activate

# Instalar dependencias
pip install -r requirements.txt
```

**Setup automatizado** (crea la BD, ejecuta migraciones y siembra datos iniciales):

```bash
python setup.py
```

> Este comando detecta si la base de datos existe, la crea si es necesario, ejecuta las migraciones de Alembic y pobla las tablas con los roles y usuarios de prueba.

**Iniciar el servidor:**

```bash
uvicorn src.main:app --reload
```

| Recurso               | URL                          |
| --------------------- | ---------------------------- |
| API Backend           | <http://localhost:8000>      |
| Documentación Swagger | <http://localhost:8000/docs> |

---

### 3. 🖥️ Frontend (React + Vite)

Abre una **nueva** terminal (mantén el backend corriendo) y ejecuta:

```bash
cd frontend

# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev
```

| Recurso      | URL                     |
| ------------ | ----------------------- |
| Interfaz Web | <http://localhost:5173> |

---

## 👥 Usuarios de Prueba

Si ejecutaste `python setup.py` (o `python seed.py`), tendrás disponibles los siguientes usuarios:

| Rol                       | Email                     | Contraseña   |
| ------------------------- | ------------------------- | ------------ |
| 🔴 Administrador          | `admin@campusguard.com`   | `admin123`   |
| 🟡 Personal / Staff       | `staff@campusguard.com`   | `staff123`   |
| 🟢 Ciudadano / Estudiante | `citizen@campusguard.com` | `citizen123` |

> ⚠️ **Nota de seguridad:** Recuerda cambiar estas credenciales y el valor de `SECRET_KEY` antes de cualquier despliegue en producción.

---

## 📁 Estructura del Proyecto

```bash
CampusGuard/
├── backend/
│   ├── src/
│   │   ├── main.py              # Punto de entrada FastAPI
│   │   ├── core/                # Config, seguridad, middlewares
│   │   ├── db/                  # Base y conexión a PostgreSQL
│   │   └── modules/
│   │       ├── auth/            # Autenticación (JWT, roles)
│   │       ├── admin/           # Catálogos, staff, usuarios
│   │       └── reports/         # Reportes, asignaciones, timeline
│   ├── alembic/
│   │   └── versions/
│   │       └── 0001_initial_schema.py   # Migración consolidada
│   ├── setup.py                 # Setup automatizado de BD
│   ├── seed.py                  # Datos iniciales
│   ├── .env.example             # Template de variables de entorno
│   └── requirements.txt
└── frontend/
    ├── src/
    │   ├── core/                # API client, contextos globales
    │   ├── shared/              # Layouts, componentes reutilizables
    │   └── modules/
    │       ├── auth/            # Login, registro, AuthContext
    │       ├── admin/           # Panel operativo, catálogos
    │       └── reports/         # Dashboard, formulario de reporte
    ├── index.html
    └── vite.config.js
```

---

## 🔄 Gestión de Migraciones

### Migración consolidada

El proyecto usa **Alembic** con una única migración consolidada (`0001_initial_schema.py`) que contiene el esquema completo de la base de datos (15 tablas).

### Si la BD ya existe y necesitas sincronizar Alembic:

```bash
cd backend
# Solo marca que el esquema actual corresponde a la migración consolidada
# NO modifica tablas ni datos
alembic stamp head
```

### Para crear nuevas migraciones en el futuro:

```bash
cd backend

# 1. Modifica los modelos en src/modules/*/models.py
# 2. Genera la migración automáticamente:
alembic revision --autogenerate -m "descripcion_del_cambio"

# 3. Revisa el archivo generado en alembic/versions/
# 4. Aplica:
alembic upgrade head
```

### Rollback de la última migración:

```bash
alembic downgrade -1
```

---

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor abre un _issue_ primero para discutir los cambios que deseas realizar antes de enviar un _pull request_.

---

<div align="center">
  Hecho con ❤️ para mantener los campus más seguros.
</div>
