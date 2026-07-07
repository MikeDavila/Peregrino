from decimal import Decimal

from rest_framework import generics, status
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import EsCliente
from consultas.models import Consulta
from .gateway import get_gateway
from .models import Pago
from .serializers import PagoSerializer

MONTO_CONSULTA = Decimal("100.00")


class GenerarLinkPagoView(APIView):
    """
    POST /api/pagos/consultas/<id>/generar-link/ — sección 9.2, paso 2:
    genera el enlace de pago (o checkout embebido) por Q100.00 y redirige
    al paciente a la pasarela. Nunca se piden datos de tarjeta aquí.
    """
    permission_classes = [IsAuthenticated, EsCliente]

    def post(self, request, pk):
        consulta = generics.get_object_or_404(Consulta, pk=pk)
        if consulta.cliente_id != request.user.id:
            raise PermissionDenied("Esta consulta no te pertenece.")
        if consulta.estado != Consulta.Estado.PENDIENTE_PAGO:
            raise ValidationError("Esta consulta ya fue pagada o no admite un nuevo cobro.")

        pago, _ = Pago.objects.get_or_create(
            consulta=consulta,
            defaults={"monto": MONTO_CONSULTA},
        )
        if not pago.referencia_transaccion:
            datos = get_gateway().crear_link_de_pago(consulta_id=consulta.id, monto=pago.monto)
            pago.referencia_transaccion = datos["referencia_transaccion"]
            pago.url_checkout = datos["url_checkout"]
            pago.save(update_fields=["referencia_transaccion", "url_checkout"])

        return Response(PagoSerializer(pago).data, status=status.HTTP_201_CREATED)


class WebhookPagoView(APIView):
    """
    POST /api/pagos/webhook/ — sección 9.2 paso 4 / 10.1: la pasarela
    notifica automáticamente si el pago fue aprobado o rechazado. Se valida
    la firma antes de confiar en la notificación (evita pagos simulados).

    Body esperado: {"referencia_transaccion": "...", "estado": "aprobado"}
    Header esperado: X-Gateway-Signature
    """
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        firma = request.headers.get("X-Gateway-Signature", "")
        if not get_gateway().validar_firma_webhook(payload=request.body, firma_recibida=firma):
            return Response({"detail": "Firma inválida."}, status=status.HTTP_403_FORBIDDEN)

        referencia = request.data.get("referencia_transaccion")
        estado = request.data.get("estado")
        if estado not in (Pago.Estado.APROBADO, Pago.Estado.RECHAZADO):
            return Response({"detail": "Estado de pago inválido."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            pago = Pago.objects.select_related("consulta").get(referencia_transaccion=referencia)
        except Pago.DoesNotExist:
            return Response({"detail": "Pago no encontrado."}, status=status.HTTP_404_NOT_FOUND)

        pago.estado = estado
        pago.save(update_fields=["estado", "actualizado_en"])

        # Sección 9.2 paso 5: solo si el pago fue aprobado, la consulta pasa
        # a la bandeja del Doctor.
        if estado == Pago.Estado.APROBADO:
            pago.consulta.estado = Consulta.Estado.PENDIENTE
            pago.consulta.save(update_fields=["estado"])

        return Response({"detail": "Webhook procesado."}, status=status.HTTP_200_OK)
