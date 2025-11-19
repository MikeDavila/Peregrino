# Tipos de documento para consultas médicas.
from typing import TypedDict, List, Literal, Optional

Estado = Literal["DRAFT", "AWAITING_PAYMENT", "PAID", "IN_REVIEW", "ANSWERED"]

class Adjunto(TypedDict, total=False):
    url: str
    tipo: str
    nombre: str

class Pago(TypedDict, total=False):
    provider: str
    intentId: str
    montoQ: float
    estado: Literal["PENDING", "PAID", "FAILED"]
    reciboUrl: Optional[str]

class Respuesta(TypedDict, total=False):
    texto: str
    adjuntos: List[Adjunto]

class Triage(TypedDict, total=False):
    motivo: str
    inicio: str | None
    duracion: str | None
    intensidad: str | None
    zona: str | None
    fiebre: bool | None
    alergias: str | None
    antecedentes: str | None
    medicamentos: str | None
    otros: str | None

class ConsultaDoc(TypedDict, total=False):
    _id: str
    pacienteId: str
    estado: Estado
    triage: Triage
    adjuntos: List[Adjunto]
    pago: Pago
    respuesta: Respuesta
    createdAt: str
    updatedAt: str
