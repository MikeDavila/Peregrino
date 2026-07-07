from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from . import views

urlpatterns = [
    path("auth/login/", views.LoginView.as_view(), name="login"),
    path("auth/login/refresh/", TokenRefreshView.as_view(), name="login-refresh"),
    path("auth/registro/", views.RegistroClienteView.as_view(), name="registro-cliente"),
    path("auth/perfil/", views.MiPerfilView.as_view(), name="mi-perfil"),
    path("admin/usuarios/", views.AdminListaUsuariosView.as_view(), name="admin-usuarios"),
    path("admin/usuarios/crear-staff/", views.AdminCrearStaffView.as_view(), name="admin-crear-staff"),
    path("admin/usuarios/<int:pk>/eliminar/", views.AdminEliminarUsuarioView.as_view(), name="admin-eliminar-usuario"),
]
