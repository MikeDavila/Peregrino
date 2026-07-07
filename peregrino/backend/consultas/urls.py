from django.urls import path
from . import views

urlpatterns = [
    path("consultas/", views.CrearConsultaView.as_view(), name="crear-consulta"),
    path("consultas/mias/", views.MisConsultasClienteView.as_view(), name="mis-consultas"),
    path("consultas/bandeja/", views.BandejaDoctorView.as_view(), name="bandeja-doctor"),
    path("consultas/<int:pk>/", views.ConsultaDetalleView.as_view(), name="consulta-detalle"),
    path("consultas/<int:pk>/mensajes/", views.EnviarMensajeView.as_view(), name="enviar-mensaje"),
    path("consultas/<int:pk>/finalizar/", views.FinalizarConsultaView.as_view(), name="finalizar-consulta"),
    path("consultas/<int:pk>/reactivar/", views.ReactivarConsultaView.as_view(), name="reactivar-consulta"),
    path("admin/resumen/", views.AdminResumenOperacionView.as_view(), name="admin-resumen"),
    path("admin/consultas/", views.AdminListaConsultasView.as_view(), name="admin-consultas"),
]
