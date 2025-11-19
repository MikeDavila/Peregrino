# Esquemas (Pydantic) para entrada/salida de usuarios.
from pydantic import BaseModel, EmailStr
from typing import Literal

class UsuarioCrear(BaseModel):
    email: EmailStr
    contrasena: str
    nombre: str
    rol: Literal["paciente", "doctor"] = "paciente"

class UsuarioPublico(BaseModel):
    id: str
    email: EmailStr
    nombre: str
    rol: Literal["paciente", "doctor"]
