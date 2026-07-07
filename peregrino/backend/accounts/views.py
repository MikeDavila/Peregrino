from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView

from auditoria.utils import registrar_bitacora
from .models import Usuario
from .permissions import EsAdministrador
from .serializers import (
    CrearCuentaStaffSerializer,
    LoginTokenSerializer,
    RegistroClienteSerializer,
    UsuarioSerializer,
)


class LoginView(TokenObtainPairView):
    """POST /api/auth/login/ — correo + contraseña, para los 3 roles."""
    serializer_class = LoginTokenSerializer


class RegistroClienteView(generics.CreateAPIView):
    """POST /api/auth/registro/ — auto-registro, solo Cliente (sección 4)."""
    serializer_class = RegistroClienteSerializer
    permission_classes = []  # público, como la landing page (sección 3)
    authentication_classes = []


class MiPerfilView(generics.RetrieveUpdateAPIView):
    """GET/PATCH /api/auth/perfil/ — perfil propio (sección 5.3 y 6)."""
    serializer_class = UsuarioSerializer

    def get_object(self):
        return self.request.user


class AdminListaUsuariosView(generics.ListAPIView):
    """GET /api/admin/usuarios/ — panel administrador (sección 7)."""
    serializer_class = UsuarioSerializer
    permission_classes = [EsAdministrador]
    queryset = Usuario.objects.all().order_by("-date_joined")

    def get_queryset(self):
        qs = super().get_queryset()
        rol = self.request.query_params.get("rol")
        if rol:
            qs = qs.filter(rol=rol)
        return qs


class AdminCrearStaffView(generics.CreateAPIView):
    """
    POST /api/admin/usuarios/crear-staff/
    Agregar doctor auxiliar / administrador (sección 7).
    """
    serializer_class = CrearCuentaStaffSerializer
    permission_classes = [EsAdministrador]

    def perform_create(self, serializer):
        usuario = serializer.save()
        registrar_bitacora(
            actor=self.request.user,
            tipo_accion="crear_staff",
            entidad_afectada=f"Usuario#{usuario.id} ({usuario.rol})",
        )


class AdminEliminarUsuarioView(APIView):
    """
    DELETE /api/admin/usuarios/<id>/eliminar/
    Baja lógica de un Cliente o Doctor (sección 7). No se borra el registro
    físicamente para preservar integridad de consultas/pagos históricos.
    """
    permission_classes = [EsAdministrador]

    def delete(self, request, pk):
        try:
            usuario = Usuario.objects.get(pk=pk)
        except Usuario.DoesNotExist:
            return Response({"detail": "Usuario no encontrado."}, status=status.HTTP_404_NOT_FOUND)

        if usuario.es_administrador:
            return Response(
                {"detail": "No se puede eliminar a otro Administrador desde aquí."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        usuario.activo = False
        usuario.is_active = False
        usuario.save(update_fields=["activo", "is_active"])
        registrar_bitacora(
            actor=request.user,
            tipo_accion="eliminar_usuario",
            entidad_afectada=f"Usuario#{usuario.id} ({usuario.rol})",
        )
        return Response({"detail": "Usuario dado de baja."}, status=status.HTTP_200_OK)
