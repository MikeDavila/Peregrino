# Clínica Peregrino — Plataforma Web de Consultas Médicas

Implementación inicial de la propuesta v3 (06/07/2026) para el Dr. Ángel Quiñonez:
landing page pública, 3 módulos por rol (Cliente / Doctor / Administrador), ciclo
de vida de consulta con pago, chat, finalización y reactivación, y bitácora de
auditoría.

## Stack (según sección 11 de la propuesta)

- **Backend:** Django + Django REST Framework, JWT (djangorestframework-simplejwt)
- **Base de datos:** PostgreSQL (sqlite por defecto para desarrollo local rápido)
- **Frontend:** React + Vite + Tailwind CSS
- **Pagos:** adaptador de pasarela (`pagos/gateway.py`) con implementación mock;
  sustituir por la integración real de Recurrente/VisaNet/Pagadito antes de producción.

## Estructura

```
peregrino/
├── backend/     Django REST API
└── frontend/    React + Vite (landing pública + 3 paneles)
```

## Cómo correrlo localmente

### 1. Backend

```bash
cd backend
python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env             # ajustar si se usará PostgreSQL real
python manage.py migrate
python manage.py createsuperuser # para entrar a /django-admin/ y crear el primer Administrador
python manage.py runserver
```

El primer usuario Administrador debe crearse así (o vía `createsuperuser` + cambiar
su `rol` a `administrador` desde `/django-admin/`), ya que las cuentas de Doctor y
Administrador no se auto-registran (sección 4 de la propuesta).

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env      # VITE_API_URL apuntando al backend
npm run dev
```

Abre `http://localhost:5173`.

## Flujo probado de punta a punta

Registro de Cliente → crear consulta → generar link de pago → webhook de pago
aprobado → consulta llega a la bandeja del Doctor → Doctor responde → Doctor
finaliza → Cliente queda bloqueado para escribir → Administrador reactiva.
Todo el flujo fue verificado contra la API antes de entregarse.

## Qué falta para producción (siguientes pasos)

- Conectar `pagos/gateway.py` con las credenciales reales de la pasarela elegida
  (Recurrente u otra, sección 9.1), reemplazando `MockGateway`.
- Subir archivos adjuntos a AWS S3 / Backblaze B2 con signed URLs (sección 10.2);
  hoy el modelo `Archivo` solo guarda la URL, falta el endpoint de subida.
- Activar 2FA para Doctor/Administrador (sección 10.3).
- Desplegar en Render: Static Site (frontend), Web Service (backend), Render
  Postgres (base de datos) — sección 11.4.
- Poner `DEBUG=False`, generar un `SECRET_KEY` real y configurar `ALLOWED_HOSTS`
  antes de publicar.
