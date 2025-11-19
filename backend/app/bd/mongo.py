# Conexión asíncrona a MongoDB y creación de índices.
from motor.motor_asyncio import AsyncIOMotorClient
from app.core.config import ajustes

cliente_mongo: AsyncIOMotorClient | None = None
bd = None

async def conectar_mongo():
    """Abre la conexión con MongoDB y prepara índices."""
    global cliente_mongo, bd
    # try/except = “try-catch”: manejar errores al conectar
    try:
        cliente_mongo = AsyncIOMotorClient(ajustes.MONGO_URI)
        bd = cliente_mongo[ajustes.MONGO_DB]
        await bd.usuarios.create_index("email", unique=True)
        await bd.consultas.create_index("pacienteId")
        await bd.consultas.create_index("estado")
    except Exception as e:
        # Nunca expongas credenciales en logs, solo el mensaje general.
        print(f"[Error] No se pudo conectar a Mongo: {e}")

async def cerrar_mongo():
    """Cierra la conexión con MongoDB."""
    global cliente_mongo
    if cliente_mongo:
        cliente_mongo.close()
