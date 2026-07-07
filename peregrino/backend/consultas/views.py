from django.db import models
from django.utils import timezone
from rest_framework import generics, status
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.models import Usuario
from accounts.permissions import EsAdministrador, EsCliente, EsDoctor, EsDoctorOAdministrador
from auditoria.utils import registrar_bitacora
from .models import Consulta, Mensaje
from .serializers import (
    ConsultaDetalleSerializer,
    ConsultaListSerializer,
    CrearConsultaSerializer,
    MensajeSerializer,
)


class CrearConsultaView(generics.CreateAPIView):
    """POST /api/consultas/ — sección 5.1. Queda pendiente_pago hasta pagar."""
    serializer_class = CrearConsultaSerializer
    permission_classes = [IsAuthenticated, EsCliente]


class MisConsultasClienteView(generics.ListAPIView):
    """GET /api/consultas/mias/ — historial del Cliente (sección 5.3)."""
    serializer_class = ConsultaListSerializer
    permission_classes = [IsAuthenticated, EsCliente]

    def get_queryset(self):
        return Consulta.objects.filter(cliente=self.request.user)


class BandejaDoctorView(generics.ListAPIView):
    """
    GET /api/consultas/bandeja/ — bandeja de mensajes del Doctor (sección 6).
    Por defecto solo las pendientes; ?estado=todas para el historial completo.
    """
    serializer_class = ConsultaListSerializer
    permission_classes = [IsAuthenticated, EsDoctor]

    def get_queryset(self):
        qs = Consulta.objects.exclude(estado=Consulta.Estado.PENDIENTE_PAGO)
        if self.request.query_params.get("estado") != "todas":
            qs = qs.filter(estado__in=[Consulta.Estado.PENDIENTE, Consulta.Estado.RESPONDIDA])
        return qs


class ConsultaDetalleView(generics.RetrieveAPIView):
    """
    GET /api/consultas/<id>/ — vista de chat (secciones 5.2 y 6).
    RBAC (sección 10.3): un Cliente solo ve sus propias consultas; un Doctor
    ve las que tiene asignadas (o sin asignar, para poder tomarlas);
    el Administrador ve todas.
    """
    serializer_class = ConsultaDetalleSerializer
    permission_classes = [IsAuthenticated]
    queryset = Consulta.objects.all()

    def get_object(self):
        consulta = super().get_object()
        usuario = self.request.user
        if usuario.es_cliente and consulta.cliente_id != usuario.id:
            raise PermissionDenied("No puedes ver la consulta de otro paciente.")
        if usuario.es_doctor and consulta.doctor_id not in (None, usuario.id):
            raise PermissionDenied("Esta consulta está asignada a otro Doctor.")
        return consulta


class EnviarMensajeView(generics.CreateAPIView):
    """
    POST /api/consultas/<id>/mensajes/ — chat (secciones 5.2 y 6).
    Si el Doctor responde y la consulta estaba 'pendiente', pasa a 'respondida'.
    Si la consulta está finalizada, el Cliente no puede escribir (sección 5.2).
    """
    serializer_class = MensajeSerializer
    permission_classes = [IsAuthenticated]

    def get_consulta(self):
        consulta = generics.get_object_or_404(Consulta, pk=self.kwargs["pk"])
        usuario = self.request.user
        if usuario.es_cliente and consulta.cliente_id != usuario.id:
            raise PermissionDenied("No puedes escribir en la consulta de otro paciente.")
        if usuario.es_doctor and consulta.doctor_id not in (None, usuario.id):
            raise PermissionDenied("Esta consulta está asignada a otro Doctor.")
        return consulta

    def perform_create(self, serializer):
        consulta = self.get_consulta()
        usuario = self.request.user

        if consulta.estado == Consulta.Estado.PENDIENTE_PAGO:
            raise ValidationError("Esta consulta aún no ha sido pagada.")
        if consulta.estado == Consulta.Estado.FINALIZADA and usuario.es_cliente:
            raise ValidationError(
                "Esta consulta fue finalizada. Debes iniciar y pagar una nueva consulta para continuar."
            )

        serializer.save(consulta=consulta, autor=usuario)

        if usuario.es_doctor:
            if consulta.doctor_id is None:
                consulta.doctor = usuario
            if consulta.estado == Consulta.Estado.PENDIENTE:
                consulta.estado = Consulta.Estado.RESPONDIDA
            consulta.save(update_fields=["doctor", "estado"])


class FinalizarConsultaView(APIView):
    """
    POST /api/consultas/<id>/finalizar/ — sección 6: acción explícita del
    Doctor que cierra el chat.
    """
    permission_classes = [IsAuthenticated, EsDoctor]

    def post(self, request, pk):
        consulta = generics.get_object_or_404(Consulta, pk=pk)
        if consulta.doctor_id not in (None, request.user.id):
            raise PermissionDenied("Esta consulta está asignada a otro Doctor.")
        consulta.estado = Consulta.Estado.FINALIZADA
        consulta.finalizada_en = timezone.now()
        consulta.doctor = request.user
        consulta.save(update_fields=["estado", "finalizada_en", "doctor"])
        return Response(ConsultaDetalleSerializer(consulta).data)


class ReactivarConsultaView(APIView):
    """
    POST /api/consultas/<id>/reactivar/ — sección 7: el Administrador
    reabre una consulta finalizada por error, sin requerir nuevo pago.
    Queda registrado en bitácora (sección 9.4 / 10.4).
    """
    permission_classes = [IsAuthenticated, EsAdministrador]

    def post(self, request, pk):
        consulta = generics.get_object_or_404(Consulta, pk=pk)
        if consulta.estado != Consulta.Estado.FINALIZADA:
            return Response(
                {"detail": "Solo se puede reactivar una consulta finalizada."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        consulta.estado = Consulta.Estado.RESPONDIDA
        consulta.finalizada_en = None
        consulta.save(update_fields=["estado", "finalizada_en"])
        registrar_bitacora(
            actor=request.user,
            tipo_accion="reactivar_consulta",
            entidad_afectada=f"Consulta#{consulta.id}",
        )
        return Response(ConsultaDetalleSerializer(consulta).data)


class AdminListaConsultasView(generics.ListAPIView):
    """
    GET /api/admin/consultas/ — sección 7: el Administrador necesita ver
    las consultas (incluidas las finalizadas) para poder reactivarlas.
    Filtros opcionales: ?estado=finalizada, ?buscar=<texto en motivo o email>.
    """
    serializer_class = ConsultaListSerializer
    permission_classes = [IsAuthenticated, EsAdministrador]

    def get_queryset(self):
        qs = Consulta.objects.all()
        estado = self.request.query_params.get("estado")
        if estado:
            qs = qs.filter(estado=estado)
        buscar = self.request.query_params.get("buscar")
        if buscar:
            qs = qs.filter(
                models.Q(motivo__icontains=buscar) | models.Q(cliente__email__icontains=buscar)
            )
        return qs


class AdminResumenOperacionView(APIView):
    """GET /api/admin/resumen/ — sección 7: visión general de la operación."""
    permission_classes = [IsAuthenticated, EsAdministrador]

    def get(self, request):
        return Response({
            "consultas_realizadas": Consulta.objects.exclude(
                estado=Consulta.Estado.PENDIENTE_PAGO
            ).count(),
            "consultas_pendientes": Consulta.objects.filter(
                estado=Consulta.Estado.PENDIENTE
            ).count(),
            "usuarios_activos": Usuario.objects.filter(activo=True).count(),
        })
