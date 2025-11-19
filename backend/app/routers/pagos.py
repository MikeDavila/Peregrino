# Simulador de checkout y webhook (mock) para pagos.
from fastapi import APIRouter, HTTPException, Depends
from bson import ObjectId
from app.bd.mongo import bd
from app.deps import obtener_usuario_actual

router = APIRouter(prefix="/pagos", tags=["pagos"])

@router.post("/checkout/{id_consulta}")
async def crear_checkout(id_consulta: str, usuario=Depends(obtener_usuario_actual)):
    """
    Simula la creación de un checkout de pago para una consulta.
    try/except: por si la BD falla o la consulta no existe.
    """
    try:
        doc = await bd.consultas.find_one({"_id": ObjectId(id_consulta)})
        if not doc:
            raise HTTPException(404, "Consulta no existe")
        if usuario["rol"] == "paciente" and doc["pacienteId"] != str(usuario["_id"]):
            raise HTTPException(403, "Prohibido")

        intent_id = f"intent_{id_consulta}"
        await bd.consultas.update_one({"_id": ObjectId(id_consulta)}, {"$set": {
            "estado": "AWAITING_PAYMENT",
            "pago.intentId": intent_id,
            "updatedAt": __import__("datetime").datetime.utcnow().isoformat()
        }})
        return {"checkout_url": f"http://localhost:5173/pago?intent={intent_id}"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error creando checkout: {e}")

@router.post("/webhook/mock")
async def webhook_mock(intent_id: str):
    """
    Webhook de pago simulado: marca la consulta como pagada.
    """
    doc = await bd.consultas.find_one({"pago.intentId": intent_id})
    if not doc:
        raise HTTPException(404, "Intent no encontrado")
    await bd.consultas.update_one({"_id": doc["_id"]}, {"$set": {
        "estado": "PAID",
        "pago.estado": "PAID",
        "updatedAt": __import__("datetime").datetime.utcnow().isoformat()
    }})
    return {"ok": True}
