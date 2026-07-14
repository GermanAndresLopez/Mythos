from google import genai
from google.genai import types
from mythos.config import settings


def _get_client() -> genai.Client:
    return genai.Client(api_key=settings.gemini_api_key)


def _embed_config() -> types.EmbedContentConfig:
    return types.EmbedContentConfig(output_dimensionality=settings.embedding_dimensions)


def generate_embedding(text: str) -> list[float]:
    client = _get_client()
    result = client.models.embed_content(
        model=settings.embedding_model,
        contents=text,
        config=_embed_config(),
    )
    return result.embeddings[0].values


def generate_embeddings_batch(texts: list[str]) -> list[list[float]]:
    client = _get_client()
    result = client.models.embed_content(
        model=settings.embedding_model,
        contents=texts,
        config=_embed_config(),
    )
    return [e.values for e in result.embeddings]
