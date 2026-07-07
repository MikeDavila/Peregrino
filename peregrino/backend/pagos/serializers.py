from rest_framework import serializers
from .models import Pago


class PagoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Pago
        fields = ["id", "consulta", "referencia_transaccion", "monto", "estado", "url_checkout", "creado_en"]
        read_only_fields = fields
