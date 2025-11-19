# Esquemas (Pydantic) para autenticación.
from pydantic import BaseModel, EmailStr

class LoginEntrada(BaseModel):
    email: EmailStr
    contrasena: str

class TokenSalida(BaseModel):
    access_token: str
    token_type: str = "bearer"
