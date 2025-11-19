# Dependencias comunes (obtención del usuario actual y verificación de rol).
from fastapi import Depends, HTTPException, status, Request
from app.core.security import decodificar_token
from app.bd.mongo import bd
import jwt

async def obtener_usuario_actual(peticion: Request):
    """
    Extrae el JWT de la cookie y busca al usuario en la base de datos.
    Si falla: lanza 401.
    """
    token = peticion.cookies.get("access_token")
    if not token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="No autorizado")
    try:
        datos = decodificar_token(token)
        usuario = await bd.usuarios.find_one({"_id": datos["sub"]})
        if not usuario:
            raise HTTPException(status_code=401, detail="Usuario no encontrado")
        return usuario
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expirado")
    except Exception:
        raise HTTPException(status_code=401, detail="Token inválido")

def requerir_rol(rol: str):
    """
    Verifica que el usuario tenga el rol especificado (paciente/doctor).
    Si no coincide: lanza 403.
    """
    async def _inner(usuario=Depends(obtener_usuario_actual)):
        if usuario.get("rol") != rol:
            raise HTTPException(status_code=403, detail="Prohibido")
        return usuario
    return _inner
