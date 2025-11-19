# Punto de entrada de FastAPI: configura CORS, rutas y ciclo de vida.
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import ajustes
from app.bd.mongo import conectar_mongo, cerrar_mongo
from app.routers import auth, consultas, pagos, archivos

app = FastAPI(title="API Consultorio Médico", version="0.1.0")

# CORS: define qué orígenes (frontend) pueden llamar a esta API
app.add_middleware(
    CORSMiddleware,
    allow_origins=ajustes.CORS_ORIGENES or ["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Registrar routers/endpoints
app.include_router(auth.router)
app.include_router(consultas.router)
app.include_router(pagos.router)
app.include_router(archivos.router)

@app.on_event("startup")
async def al_iniciar():
    """Se ejecuta al arrancar la app: abrimos conexión a Mongo."""
    await conectar_mongo()

@app.on_event("shutdown")
async def al_detener():
    """Se ejecuta al cerrar la app: cerramos conexión a Mongo."""
    await cerrar_mongo()

@app.get("/salud")
async def salud():
    """Endpoint simple para verificar que la API está viva."""
    return {"ok": True}
