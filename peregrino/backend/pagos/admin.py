from django.contrib import admin
from .models import Pago


@admin.register(Pago)
class PagoAdmin(admin.ModelAdmin):
    list_display = ("id", "consulta", "referencia_transaccion", "monto", "estado", "creado_en")
    list_filter = ("estado",)
    search_fields = ("referencia_transaccion",)
