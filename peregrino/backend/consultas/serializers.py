from rest_framework import serializers

from .models import Archivo, Consulta, Mensaje


class ArchivoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Archivo
        fields = ["id", "url_almacenamiento", "tipo_archivo", "subido_en", "subido_por"]
        read_only_fields = ["id", "subido_en", "subido_por"]


class MensajeSerializer(serializers.ModelSerializer):
    autor_nombre = serializers.CharField(source="autor.get_full_name", read_only=True)
    autor_rol = serializers.CharField(source="autor.rol", read_only=True)

    class Meta:
        model = Mensaje
        fields = ["id", "consulta", "autor", "autor_nombre", "autor_rol", "contenido", "creado_en"]
        read_only_fields = ["id", "autor", "creado_en", "consulta"]


class ConsultaListSerializer(serializers.ModelSerializer):
    """Para bandejas / historiales (secciones 5.3 y 6)."""

    cliente_nombre = serializers.CharField(source="cliente.get_full_name", read_only=True)
    doctor_nombre = serializers.CharField(source="doctor.get_full_name", read_only=True)

    class Meta:
        model = Consulta
        fields = [
            "id", "cliente", "cliente_nombre", "doctor", "doctor_nombre",
            "motivo", "estado", "creada_en", "finalizada_en",
        ]


class ConsultaDetalleSerializer(serializers.ModelSerializer):
    """Vista de chat completa (secciones 5.2 y 6)."""

    mensajes = MensajeSerializer(many=True, read_only=True)
    archivos = ArchivoSerializer(many=True, read_only=True)
    cliente_nombre = serializers.CharField(source="cliente.get_full_name", read_only=True)
    doctor_nombre = serializers.CharField(source="doctor.get_full_name", read_only=True)
    esta_bloqueada_para_cliente = serializers.BooleanField(read_only=True)

    class Meta:
        model = Consulta
        fields = [
            "id", "cliente", "cliente_nombre", "doctor", "doctor_nombre",
            "motivo", "antecedentes", "medicamentos_actuales", "condiciones_preexistentes",
            "estado", "creada_en", "finalizada_en", "esta_bloqueada_para_cliente",
            "mensajes", "archivos",
        ]
        read_only_fields = [
            "id", "cliente", "doctor", "estado", "creada_en", "finalizada_en", "mensajes", "archivos",
        ]


class CrearConsultaSerializer(serializers.ModelSerializer):
    """
    Sección 5.1: el Cliente llena el formulario. La consulta se crea en
    estado pendiente_pago; solo pasa a 'pendiente' (visible al Doctor)
    cuando el pago se confirma (ver pagos/views.py, sección 9.2).
    """

    class Meta:
        model = Consulta
        fields = ["id", "motivo", "antecedentes", "medicamentos_actuales", "condiciones_preexistentes", "estado"]
        read_only_fields = ["id", "estado"]

    def create(self, validated_data):
        validated_data["cliente"] = self.context["request"].user
        validated_data["estado"] = Consulta.Estado.PENDIENTE_PAGO
        return super().create(validated_data)
