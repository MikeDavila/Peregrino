# Tipos de documento (para referencia/consistencia).
from typing import Literal, TypedDict

Rol = Literal["paciente", "doctor"]

class UsuarioDoc(TypedDict, total=False):
    _id: str
    email: str
    hash: str
    nombre: str
    rol: Rol
    createdAt: str
