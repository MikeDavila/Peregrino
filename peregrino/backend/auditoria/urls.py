from django.urls import path
from . import views

urlpatterns = [
    path("admin/bitacora/", views.BitacoraListView.as_view(), name="bitacora-list"),
]
