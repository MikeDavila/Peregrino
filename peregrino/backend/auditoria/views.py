from rest_framework import generics

from accounts.permissions import EsAdministrador
from .models import Bitacora
from .serializers import BitacoraSerializer


class BitacoraListView(generics.ListAPIView):
    """GET /api/admin/bitacora/ — visión general de acciones sensibles (sección 7)."""
    serializer_class = BitacoraSerializer
    permission_classes = [EsAdministrador]
    queryset = Bitacora.objects.all()
