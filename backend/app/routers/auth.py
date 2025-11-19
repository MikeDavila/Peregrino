# Endpoints de autenticación: registro, login, logout.
from fastapi import APIRouter, HTTPException, Response
from datetime import timedelta
from app.bd.mongo import bd
from app.schemas.user import UsuarioCrear, UsuarioPublico
from app.schemas.auth import LoginEntrada
from app.core.security import hash_contrasena, verificar_contrasena, crear_token
from app.core.config import ajustes

router = APIRouter(prefix="/auth", tags=["auth"])

@router.post("/register", response_model=UsuarioPublico)
async def registrar(datos: UsuarioCrear):
    """
    Crea un usuario nuevo.
    try/except: controlamos duplicados u otros errores de BD.
    """
    try:
        ya_existe = await bd.usuarios.find_one({"email": datos.email})
        if ya_existe:
            raise HTTPException(status_code=409, detail="Email ya registrado")

        documento = {
            "email": datos.email,
            "hash": hash_contrasena(datos.contrasena),
            "nombre": datos.nombre,
            "rol": datos.rol,
            "createdAt": __import__("datetime").datetime.utcnow().isoformat()
        }
        res = await bd.usuarios.insert_one(documento)
        return {"id": str(res.inserted_id), "email": documento["email"], "nombre": documento["nombre"], "rol": documento["rol"]}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error al registrar: {e}")

@router.post("/login")
async def iniciar_sesion(datos: LoginEntrada, respuesta: Response):
    """
    Valida credenciales y coloca tokens en cookies httpOnly.
    """
    usuario = await bd.usuarios.find_one({"email": datos.email})
    if not usuario or not verificar_contrasena(datos.contrasena, usuario["hash"]):
        raise HTTPException(status_code=401, detail="Credenciales inválidas")

    acceso = crear_token(str(usuario["_id"]), timedelta(minutes=ajustes.TOKEN_ACCESO_MIN))
    refresco = crear_token(str(usuario["_id"]), timedelta(days=ajustes.TOKEN_REFRESH_DIAS))

    # Cookies httpOnly (secure=True en producción con HTTPS)
    respuesta.set_cookie("access_token", acceso, httponly=True, samesite="lax")
    respuesta.set_cookie("refresh_token", refresco, httponly=True, samesite="lax")
    return {"ok": True, "rol": usuario["rol"], "nombre": usuario["nombre"], "id": str(usuario["_id"])}

@router.post("/logout")
async def cerrar_sesion(respuesta: Response):
    """Borra cookies de sesión."""
    respuesta.delete_cookie("access_token")
    respuesta.delete_cookie("refresh_token")
    return {"ok": True}
