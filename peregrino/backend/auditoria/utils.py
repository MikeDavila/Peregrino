from .models import Bitacora


def registrar_bitacora(actor, tipo_accion, entidad_afectada, detalle=""):
    """Helper simple para dejar constancia de una acción sensible."""
    return Bitacora.objects.create(
        actor=actor,
        tipo_accion=tipo_accion,
        entidad_afectada=entidad_afectada,
        detalle=detalle,
    )
