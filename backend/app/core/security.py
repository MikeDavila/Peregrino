# Funciones de seguridad: hash/verify de contraseña y emisión/verificación de JWT.
from datetime import datetime, timedelta, timezone
from passlib.context import CryptContext
import jwt
from app.core.config import ajustes

_contexto_hash = CryptContext(schemes=["bcrypt"], deprecated="auto")

def hash_contrasena(contrasena_plana: str) -> str:
    """Genera un hash seguro de la contraseña (bcrypt)."""
    return _contexto_hash.hash(contrasena_plana)

def verificar_contrasena(contrasena_plana: str, hash_guardado: str) -> bool:
    """Verifica que la contraseña plana coincida con el hash guardado."""
    return _contexto_hash.verify(contrasena_plana, hash_guardado)

def crear_token(id_usuario: str, duracion: timedelta) -> str:
    """Crea un JWT con expiración usando HS256 (por defecto)."""
    ahora = datetime.now(timezone.utc)
    payload = {"sub": id_usuario, "iat": int(ahora.timestamp()), "exp": int((ahora + duracion).timestamp())}
    return jwt.encode(payload, ajustes.JWT_SECRETO, algorithm=ajustes.JWT_ALGORITMO)

def decodificar_token(token: str) -> dict:
    """Decodifica un JWT y retorna su payload (lanza excepción si es inválido/expirado)."""
    return jwt.decode(token, ajustes.JWT_SECRETO, algorithms=[ajustes.JWT_ALGORITMO])
