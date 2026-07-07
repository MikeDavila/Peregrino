from django.urls import path
from . import views

urlpatterns = [
    path("pagos/consultas/<int:pk>/generar-link/", views.GenerarLinkPagoView.as_view(), name="generar-link-pago"),
    path("pagos/webhook/", views.WebhookPagoView.as_view(), name="webhook-pago"),
]
