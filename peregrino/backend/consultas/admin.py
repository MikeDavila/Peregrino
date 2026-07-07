from django.contrib import admin
from .models import Archivo, Consulta, Mensaje


class MensajeInline(admin.TabularInline):
    model = Mensaje
    extra = 0
    readonly_fields = ("autor", "contenido", "creado_en")


class ArchivoInline(admin.TabularInline):
    model = Archivo
    extra = 0


@admin.register(Consulta)
class ConsultaAdmin(admin.ModelAdmin):
    list_display = ("id", "cliente", "doctor", "estado", "creada_en", "finalizada_en")
    list_filter = ("estado",)
    search_fields = ("cliente__email", "doctor__email", "motivo")
    inlines = [MensajeInline, ArchivoInline]
