# Presign S3 (opcional). En DEV responde con URLs mock.
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from app.core.config import ajustes
from app.deps import obtener_usuario_actual

router = APIRouter(prefix="/archivos", tags=["archivos"])

class PresignEntrada(BaseModel):
    nombre_archivo: str
    tipo_contenido: str

@router.post("/presign")
async def presignar_archivo(datos: PresignEntrada, usuario=Depends(obtener_usuario_actual)):
    """
    Genera URL presignada para subir archivos a S3.
    Si no hay configuración AWS: devuelve URLs mock para pruebas locales.
    """
    if not ajustes.S3_BUCKET or not ajustes.AWS_REGION:
        return {
            "upload_url": "http://localhost:9999/dev-upload-skip",
            "file_url": f"http://localhost:9999/static/{datos.nombre_archivo}",
            "mock": True
        }

    import boto3
    s3 = boto3.client(
        "s3",
        region_name=ajustes.AWS_REGION,
        aws_access_key_id=ajustes.AWS_ACCESS_KEY_ID,
        aws_secret_access_key=ajustes.AWS_SECRET_ACCESS_KEY,
    )
    clave = f"uploads/{usuario['_id']}/{datos.nombre_archivo}"
    url = s3.generate_presigned_url(
        ClientMethod="put_object",
        Params={"Bucket": ajustes.S3_BUCKET, "Key": clave, "ContentType": datos.tipo_contenido},
        ExpiresIn=300
    )
    url_publica = f"https://{ajustes.S3_BUCKET}.s3.{ajustes.AWS_REGION}.amazonaws.com/{clave}"
    return {"upload_url": url, "file_url": url_publica, "mock": False}
