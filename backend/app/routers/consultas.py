# Endpoints para crear/listar/detallar consultas y que el doctor responda.
from fastapi import APIRouter, Depends, HTTPException, Query
from bson import ObjectId
from app.bd.mongo import bd
from app.deps import obtener_usuario_actual, requerir_rol
from app.schemas.consulta import ConsultaCrear, ConsultaPublica
from typing import List

router = APIRouter(prefix="/consultas", tags=["consultas"])

@router.post("", response_model=ConsultaPublica)
async def crear_consulta(entrada: ConsultaCrear, usuario=Depends(requerir_rol("paciente"))):
    """
    Crea una consulta en estado DRAFT (borrador) con pago pendiente.
    """
    ahora = __import__("datetime").datetime.utcnow().isoformat()
    documento = {
        "pacienteId": str(usuario["_id"]),
        "estado": "DRAFT",
        "triage": entrada.triage.model_dump(),
        "adjuntos": [a.model_dump() for a in entrada.adjuntos],
        "pago": {"provider": "mock", "intentId": "", "montoQ": 100.0, "estado": "PENDING"},
        "createdAt": ahora, "updatedAt": ahora
    }
    res = await bd.consultas.insert_one(documento)
    documento["_id"] = res.inserted_id
    return {
        "id": str(documento["_id"]),
        "pacienteId": documento["pacienteId"],
        "estado": documento["estado"],
        "triage": documento["triage"],
        "adjuntos": documento["adjuntos"],
        "pago": documento["pago"],
        "respuesta": None
    }

@router.get("", response_model=List[ConsultaPublica])
async def listar_consultas(mias: int = Query(0), usuario=Depends(obtener_usuario_actual)):
    """
    Lista consultas:
      - Paciente: las suyas (mias=1).
      - Doctor: las PAID/IN_REVIEW/ANSWERED.
    Uso de 'for': recorremos el cursor para construir la lista de salida.
    """
    consulta_bd = {}
    if mias == 1 and usuario.get("rol") == "paciente":
        consulta_bd["pacienteId"] = str(usuario["_id"])
    elif usuario.get("rol") == "doctor":
        consulta_bd["estado"] = {"$in": ["PAID", "IN_REVIEW", "ANSWERED"]}

    cursor = bd.consultas.find(consulta_bd).sort("createdAt", -1)
    salida: list[ConsultaPublica] = []

    # Ejemplo de 'for': iteramos resultados de BD
    async for c in cursor:
        salida.append({
            "id": str(c["_id"]),
            "pacienteId": c["pacienteId"],
            "estado": c["estado"],
            "triage": c["triage"],
            "adjuntos": c.get("adjuntos", []),
            "pago": c.get("pago"),
            "respuesta": c.get("respuesta")
        })
    return salida

@router.get("/{id_consulta}", response_model=ConsultaPublica)
async def detalle_consulta(id_consulta: str, usuario=Depends(obtener_usuario_actual)):
    """
    Retorna el detalle de una consulta.
    match-case: ilustra cómo decidir por rol (Python 3.10+).
    """
    doc = await bd.consultas.find_one({"_id": ObjectId(id_consulta)})
    if not doc:
        raise HTTPException(404, "No encontrada")

    # match-case: similar a un switch/case tradicional
    match usuario.get("rol"):
        case "paciente":
            if doc["pacienteId"] != str(usuario["_id"]):
                raise HTTPException(403, "Prohibido")
        case "doctor":
            pass  # El doctor puede ver (no cambiamos nada)
        case _:
            raise HTTPException(403, "Rol no permitido")

    return {
        "id": str(doc["_id"]),
        "pacienteId": doc["pacienteId"],
        "estado": doc["estado"],
        "triage": doc["triage"],
        "adjuntos": doc.get("adjuntos", []),
        "pago": doc.get("pago"),
        "respuesta": doc.get("respuesta")
    }

@router.post("/{id_consulta}/estado")
async def cambiar_estado(id_consulta: str, estado: str, usuario=Depends(requerir_rol("doctor"))):
    """
    Cambia estado: IN_REVIEW o ANSWERED.
    """
    if estado not in ["IN_REVIEW", "ANSWERED"]:
        raise HTTPException(400, "Estado inválido")
    await bd.consultas.update_one(
        {"_id": ObjectId(id_consulta)},
        {"$set": {"estado": estado, "updatedAt": __import__("datetime").datetime.utcnow().isoformat()}}
    )
    return {"ok": True}

@router.post("/{id_consulta}/responder")
async def responder(id_consulta: str, texto: str, usuario=Depends(requerir_rol("doctor"))):
    """
    El doctor responde la consulta y se marca como ANSWERED.
    """
    await bd.consultas.update_one(
        {"_id": ObjectId(id_consulta)},
        {"$set": {
            "respuesta": {"texto": texto, "adjuntos": []},
            "estado": "ANSWERED",
            "updatedAt": __import__("datetime").datetime.utcnow().isoformat()
        }}
    )
    return {"ok": True}
