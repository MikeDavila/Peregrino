# Esquemas (Pydantic) para consultas médicas.
from pydantic import BaseModel, HttpUrl
from typing import List, Optional, Literal

class Triage(BaseModel):
    motivo: str
    inicio: Optional[str] = None
    duracion: Optional[str] = None
    intensidad: Optional[str] = None
    zona: Optional[str] = None
    fiebre: Optional[bool] = None
    alergias: Optional[str] = None
    antecedentes: Optional[str] = None
    medicamentos: Optional[str] = None
    otros: Optional[str] = None

class Adjunto(BaseModel):
    url: HttpUrl
    tipo: str
    nombre: str

class ConsultaCrear(BaseModel):
    triage: Triage
    adjuntos: List[Adjunto] = []

class ConsultaPublica(BaseModel):
    id: str
    pacienteId: str
    estado: Literal["DRAFT","AWAITING_PAYMENT","PAID","IN_REVIEW","ANSWERED"]
    triage: Triage
    adjuntos: List[Adjunto] = []
    pago: dict | None = None
    respuesta: dict | None = None
