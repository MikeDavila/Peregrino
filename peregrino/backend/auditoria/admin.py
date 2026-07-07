from django.contrib import admin
from .models import Bitacora


@admin.register(Bitacora)
class BitacoraAdmin(admin.ModelAdmin):
    list_display = ("fecha_hora", "actor", "tipo_accion", "entidad_afectada")
    list_filter = ("tipo_accion",)
    readonly_fields = ("actor", "tipo_accion", "entidad_afectada", "fecha_hora", "detalle")

    def has_add_permission(self, request):
        return False
