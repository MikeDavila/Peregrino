from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from .models import Usuario


class UsuarioSerializer(serializers.ModelSerializer):
    """Representación segura de un usuario (sin contraseña)."""

    class Meta:
        model = Usuario
        fields = [
            "id", "username", "first_name", "last_name", "email",
            "telefono", "edad", "rol", "activo",
            "especializacion", "horario_atencion",
        ]
        read_only_fields = ["id", "rol"]


class RegistroClienteSerializer(serializers.ModelSerializer):
    """
    Registro público (sección 4): SOLO Clientes pueden auto-registrarse.
    Campos: nombre completo, edad, teléfono y correo electrónico.
    No se solicita DPI ni datos bancarios (sección 8/10.2).
    """

    password = serializers.CharField(write_only=True, validators=[validate_password])
    nombre_completo = serializers.CharField(write_only=True)

    class Meta:
        model = Usuario
        fields = ["email", "telefono", "edad", "password", "nombre_completo"]

    def create(self, validated_data):
        nombre_completo = validated_data.pop("nombre_completo").strip()
        partes = nombre_completo.split(" ", 1)
        first_name, last_name = partes[0], (partes[1] if len(partes) > 1 else "")
        email = validated_data["email"]
        usuario = Usuario(
            username=email,
            email=email,
            telefono=validated_data.get("telefono", ""),
            edad=validated_data.get("edad"),
            first_name=first_name,
            last_name=last_name,
            rol=Usuario.Rol.CLIENTE,
        )
        usuario.set_password(validated_data["password"])
        usuario.save()
        return usuario


class CrearCuentaStaffSerializer(serializers.ModelSerializer):
    """
    Sección 7: el Administrador crea cuentas de Doctor u otro Administrador.
    Nunca se expone este serializer a un endpoint de auto-registro.
    """

    password = serializers.CharField(write_only=True, validators=[validate_password])
    nombre_completo = serializers.CharField(write_only=True)

    class Meta:
        model = Usuario
        fields = [
            "email", "telefono", "password", "nombre_completo", "rol",
            "especializacion", "horario_atencion",
        ]

    def validate_rol(self, value):
        if value not in (Usuario.Rol.DOCTOR, Usuario.Rol.ADMINISTRADOR):
            raise serializers.ValidationError(
                "Este endpoint solo crea cuentas de Doctor o Administrador."
            )
        return value

    def create(self, validated_data):
        nombre_completo = validated_data.pop("nombre_completo").strip()
        partes = nombre_completo.split(" ", 1)
        first_name, last_name = partes[0], (partes[1] if len(partes) > 1 else "")
        email = validated_data["email"]
        usuario = Usuario(
            username=email,
            email=email,
            telefono=validated_data.get("telefono", ""),
            first_name=first_name,
            last_name=last_name,
            rol=validated_data["rol"],
            especializacion=validated_data.get("especializacion", ""),
            horario_atencion=validated_data.get("horario_atencion", ""),
        )
        usuario.set_password(validated_data["password"])
        usuario.save()
        return usuario


class LoginTokenSerializer(TokenObtainPairSerializer):
    """
    Login unificado por correo/contraseña (sección 4). El rol viaja embebido
    en el token para que el frontend redirija al módulo correspondiente.
    """

    def validate(self, attrs):
        data = super().validate(attrs)
        data["rol"] = self.user.rol
        data["nombre"] = self.user.get_full_name() or self.user.username
        data["usuario_id"] = self.user.id
        return data

    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token["rol"] = user.rol
        return token
