from django.conf import settings
from django.db import models


class Bitacora(models.Model):
    """
    Registro de auditoría (secciones 7 y 10.4): quién ejecuta la acción,
    tipo de acción, fecha/hora y entidad afectada. Se usa para rastrear
    acciones sensibles del Administrador (eliminar usuario, reactivar
    consulta, crear doctor auxiliar).
    """

    actor = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True,
        related_name="acciones_bitacora",
    )
    tipo_accion = models.CharField(max_length=100)
    entidad_afectada = models.CharField(max_length=255)
    fecha_hora = models.DateTimeField(auto_now_add=True)
    detalle = models.TextField(blank=True)

    class Meta:
        ordering = ["-fecha_hora"]
        verbose_name = "Entrada de bitácora"
        verbose_name_plural = "Bitácora de auditoría"

    def __str__(self):
        return f"[{self.fecha_hora}] {self.actor} -> {self.tipo_accion} ({self.entidad_afectada})"
