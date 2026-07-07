"""
Integración con pasarela de pago (sección 9).

Este módulo es un ADAPTADOR: aísla el resto del sistema del proveedor real
(Recurrente, VisaNet, Pagadito, etc.) para que cambiar de proveedor no
implique tocar vistas ni modelos. Implementa una versión "mock" para
desarrollo; sustituye MockGateway por la llamada real a la API del
proveedor elegido antes de producción.

Flujo (sección 9.2):
1. crear_link_de_pago() -> genera un enlace/checkout alojado por el monto.
2. El paciente paga en la página del proveedor (nunca en el sitio de la Clínica).
3. La pasarela llama a nuestro webhook -> validar_firma_webhook() antes de
   marcar el pago como aprobado (sección 10.1: evitar pagos simulados).
"""

import hashlib
import hmac
import uuid
from django.conf import settings


class PagoGatewayError(Exception):
    pass


class BaseGateway:
    def crear_link_de_pago(self, *, consulta_id: int, monto) -> dict:
        raise NotImplementedError

    def validar_firma_webhook(self, *, payload: bytes, firma_recibida: str) -> bool:
        raise NotImplementedError


class MockGateway(BaseGateway):
    """
    Simula un proveedor tipo 'Recurrente' con checkout alojado y webhook
    firmado con HMAC. Útil para desarrollo local sin credenciales reales.
    """

    def crear_link_de_pago(self, *, consulta_id: int, monto) -> dict:
        referencia = f"MOCK-{uuid.uuid4().hex[:12]}"
        url_checkout = f"https://checkout.mock-gateway.test/pay/{referencia}"
        return {"referencia_transaccion": referencia, "url_checkout": url_checkout}

    def validar_firma_webhook(self, *, payload: bytes, firma_recibida: str) -> bool:
        secreto = getattr(settings, "PAGO_WEBHOOK_SECRET", "dev-secret").encode()
        firma_esperada = hmac.new(secreto, payload, hashlib.sha256).hexdigest()
        return hmac.compare_digest(firma_esperada, firma_recibida or "")


def get_gateway() -> BaseGateway:
    # Punto único de extensión: aquí se elegiría RecurrenteGateway() en producción,
    # leyendo credenciales desde variables de entorno (nunca hardcoded).
    return MockGateway()
