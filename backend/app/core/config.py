# Este archivo centraliza la configuración del proyecto (lectura de variables de entorno).
from pydantic_settings import BaseSettings, SettingsConfigDict

class Ajustes(BaseSettings):
    # Base de datos
    MONGO_URI: str = "mongodb://root:example@localhost:27017"
    MONGO_DB: str = "doctor_app"

    # Seguridad / JWT
    JWT_SECRETO: str = "cambia_este_valor"
    JWT_ALGORITMO: str = "HS256"
    TOKEN_ACCESO_MIN: int = 30
    TOKEN_REFRESH_DIAS: int = 7

    # AWS S3
    AWS_REGION: str | None = None
    S3_BUCKET: str | None = None
    AWS_ACCESS_KEY_ID: str | None = None
    AWS_SECRET_ACCESS_KEY: str | None = None

    # CORS
    CORS_ORIGENES: list[str] | str = []

    model_config = SettingsConfigDict(env_file=".env", case_sensitive=False)

ajustes = Ajustes()

# Normalizamos CORS_ORIGENES si vino como string separado por comas
if isinstance(ajustes.CORS_ORIGENES, str):
    ajustes.CORS_ORIGENES = [o.strip() for o in ajustes.CORS_ORIGENES.split(",") if o.strip()]
