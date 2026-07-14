from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    supabase_url: str
    supabase_service_role_key: str
    supabase_anon_key: str = ""
    groq_api_key: str
    gemini_api_key: str = ""
    embedding_model: str = "gemini-embedding-001"
    groq_model: str = "llama-3.3-70b-versatile"
    embedding_dimensions: int = 768

    model_config = {"env_file": ".env", "env_file_encoding": "utf-8"}


settings = Settings()
