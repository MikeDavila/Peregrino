from django.db import models

from consultas.models import Consulta


class Pago(models.Model):
    """
    Sección 8/9: nunca se guardan datos de tarjeta. Solo la referencia de
    transacción que devuelve la pasarela de pago (checkout alojado / link
    de pago), el monto, fecha y estado.
    """

    class Estado(models.TextChoices):
        PENDIENTE = "pendiente", "Pendiente"
        APROBADO = "aprobado", "Aprobado"
        RECHAZADO = "rechazado", "Rechazado"

    consulta = models.OneToOneField(Consulta, on_delete=models.CASCADE, related_name="pago")
    referencia_transaccion = models.CharField(max_length=150, unique=True)
    monto = models.DecimalField(max_digits=8, decimal_places=2, default=100.00)
    estado = models.CharField(max_length=20, choices=Estado.choices, default=Estado.PENDIENTE)
    creado_en = models.DateTimeField(auto_now_add=True)
    actualizado_en = models.DateTimeField(auto_now=True)
    url_checkout = models.URLField(blank=True, help_text="Página de pago alojada por la pasarela.")

    def __str__(self):
        return f"Pago#{self.id} Q{self.monto} [{self.estado}] Consulta#{self.consulta_id}"
