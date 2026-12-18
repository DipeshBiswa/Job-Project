from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict

# backend/.env, regardless of where you start the server from 
ENV_FILE = Path(__file__).resolve().parents[1] / ".env"

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=ENV_FILE, extra="ignore")

    #database
    mongodb_uri: str = "mongodb://localhost:27017"
    database_name: str = "job_project"

    #auth 
    jwt_secret: str
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 90

    #cookies

    cookie_secure: bool = False
    cookie_samesite: str = "lax"

    #cors
    cors_origin: list[str] = ["http://localhost:5173", "http://127.0.0.1:5173"]


settings = Settings()