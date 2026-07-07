from rest_framework import serializers
from .models import Bitacora


class BitacoraSerializer(serializers.ModelSerializer):
    actor_nombre = serializers.CharField(source="actor.get_full_name", read_only=True)

    class Meta:
        model = Bitacora
        fields = ["id", "actor", "actor_nombre", "tipo_accion", "entidad_afectada", "fecha_hora", "detalle"]
