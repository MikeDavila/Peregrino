from django.contrib import admin
from django.contrib.auth.admin import UserAdmin

from .models import Usuario


@admin.register(Usuario)
class UsuarioAdmin(UserAdmin):
    list_display = ("email", "first_name", "last_name", "rol", "activo", "is_active")
    list_filter = ("rol", "activo", "is_active")
    search_fields = ("email", "first_name", "last_name")
    fieldsets = UserAdmin.fieldsets + (
        ("Datos de la Clínica", {
            "fields": ("rol", "telefono", "edad", "activo", "especializacion", "horario_atencion"),
        }),
    )
