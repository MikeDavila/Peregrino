from django.conf import settings
from django.db import models


class Consulta(models.Model):
    """
    Ciclo de vida de consulta (secciones 2, 5, 6, 8):
    pendiente_pago -> pendiente -> respondida -> finalizada
    Un Administrador puede reactivar una consulta finalizada (sección 7).
    """

    class Estado(models.TextChoices):
        PENDIENTE_PAGO = "pendiente_pago", "Pendiente de pago"
        PENDIENTE = "pendiente", "Pendiente"          # pagada, esperando al Doctor
        RESPONDIDA = "respondida", "Respondida"        # el Doctor ya escribió algo
        FINALIZADA = "finalizada", "Finalizada"        # cerrada por el Doctor

    cliente = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="consultas_como_cliente",
    )
    doctor = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True,
        related_name="consultas_como_doctor",
    )

    # Formulario de consulta (sección 5.1)
    motivo = models.TextField(help_text='Ej. "me duele el estómago desde hace dos días"')
    antecedentes = models.TextField(blank=True)
    medicamentos_actuales = models.TextField(blank=True)
    condiciones_preexistentes = models.TextField(blank=True)

    estado = models.CharField(max_length=20, choices=Estado.choices, default=Estado.PENDIENTE_PAGO)
    creada_en = models.DateTimeField(auto_now_add=True)
    finalizada_en = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-creada_en"]

    def __str__(self):
        return f"Consulta#{self.id} de {self.cliente} [{self.estado}]"

    @property
    def esta_bloqueada_para_cliente(self):
        """
        Sección 5.2: si el Doctor finalizó, el campo para escribir se
        deshabilita hasta que se pague una nueva consulta.
        """
        return self.estado == self.Estado.FINALIZADA


class Mensaje(models.Model):
    """Vista tipo chat (secciones 5.2 y 6)."""

    consulta = models.ForeignKey(Consulta, on_delete=models.CASCADE, related_name="mensajes")
    autor = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    contenido = models.TextField()
    creado_en = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["creado_en"]

    def __str__(self):
        return f"Mensaje#{self.id} en Consulta#{self.consulta_id}"


class Archivo(models.Model):
    """
    Sección 8: los archivos pesados se guardan en almacenamiento externo
    (AWS S3 / Backblaze B2); aquí solo se guarda la URL/llave (signed URL,
    sección 10.2), nunca el binario.
    """

    consulta = models.ForeignKey(Consulta, on_delete=models.CASCADE, related_name="archivos")
    subido_por = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True)
    url_almacenamiento = models.URLField(help_text="Signed URL de corta duración, no pública permanente.")
    tipo_archivo = models.CharField(max_length=50, help_text="ej. image/jpeg, application/pdf")
    subido_en = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Archivo#{self.id} de Consulta#{self.consulta_id}"
