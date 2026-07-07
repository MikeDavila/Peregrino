from django.contrib.auth.models import AbstractUser
from django.db import models


class Usuario(AbstractUser):
    """
    Usuario del sistema. Los tres roles descritos en la propuesta
    (sección 4): Cliente, Doctor, Administrador.

    - Cliente: se crea por auto-registro (ver RegistroClienteSerializer).
    - Doctor y Administrador: los crea el Administrador desde su módulo
      (sección 7), nunca por auto-registro.
    """

    class Rol(models.TextChoices):
        CLIENTE = "cliente", "Cliente"
        DOCTOR = "doctor", "Doctor"
        ADMINISTRADOR = "administrador", "Administrador"

    email = models.EmailField(unique=True)
    rol = models.CharField(max_length=20, choices=Rol.choices, default=Rol.CLIENTE)
    telefono = models.CharField(max_length=30, blank=True)
    edad = models.PositiveIntegerField(null=True, blank=True)
    activo = models.BooleanField(default=True)  # baja lógica (sección 7: Eliminar usuario)

    # Campos de perfil profesional para Doctor (sección 6)
    especializacion = models.CharField(max_length=150, blank=True)
    horario_atencion = models.CharField(max_length=150, blank=True)

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["username"]

    def __str__(self):
        return f"{self.get_full_name() or self.username} ({self.rol})"

    @property
    def es_cliente(self):
        return self.rol == self.Rol.CLIENTE

    @property
    def es_doctor(self):
        return self.rol == self.Rol.DOCTOR

    @property
    def es_administrador(self):
        return self.rol == self.Rol.ADMINISTRADOR
