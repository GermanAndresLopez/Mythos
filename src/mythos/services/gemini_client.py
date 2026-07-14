import json

from groq import Groq
from mythos.config import settings
from mythos.schemas.ai_response import MythResearchResponse

SYSTEM_INSTRUCTION = """Eres un investigador experto en mitología comparada y religiones antiguas.
Debes responder ÚNICAMENTE con JSON válido que cumpla el esquema especificado.
TODA la respuesta (títulos, descripciones, resúmenes, nombres de motivos) DEBE estar en ESPAÑOL.

Para cada relato cultural que describas, DEBES incluir MÚLTIPLES fuentes citables (mínimo 2 por civilización).
Incluye textos primarios, estudios académicos y obras de referencia.
No inventes fuentes. Si no puedes encontrar una fuente verificable, no incluyas esa afirmación.

Distingue claramente entre:
- 'academica': trabajo académico revisado por pares
- 'religiosa-tradicional': textos primarios religiosos/tradicionales
- 'especulativa-paleocontacto': teorías de astronautas antiguos/alternativas

Marca year_certainty honestamente: 'alto' solo para textos bien datados,
'medio' para consenso académico con debate, 'bajo' para estimaciones.

Responde con un objeto JSON con esta estructura:
{
    "myth_title": "string (en español)",
    "myth_description": "string (en español, mín 50 caracteres)",
    "accounts": [
        {
            "culture_name": "string (en español)",
            "culture_language_family": "string o null",
            "culture_period_start": int_o_null,
            "culture_period_end": int_o_null,
            "culture_latitude": float_o_null,
            "culture_longitude": float_o_null,
            "culture_description": "string (descripción general de la civilización en español, 2-3 oraciones)",
            "culture_characteristics": "string (características principales: tipo de sociedad, economía, organización)",
            "culture_religion": "string (religión y creencias principales)",
            "culture_notable_achievements": "string (logros y legado más destacados)",
            "summary": "string (en español, mín 50 caracteres, mín 10 palabras)",
            "year_min": int_o_null,
            "year_max": int_o_null,
            "year_certainty": "alto|medio|bajo",
            "interpretive_tradition": "academica|religiosa-tradicional|especulativa-paleocontacto",
            "sources": [
                {
                    "citation": "string",
                    "source_type": "primaria|academica|divulgativa|especulativa",
                    "url": "string o null"
                }
            ],
            "motifs": ["string (en español)"]
        }
    ]
}"""

PROMPT_TEMPLATE = """Investiga el arquetipo mitológico: "{topic}"

DEBES encontrar AL MENOS 10 civilizaciones diferentes que tengan relatos relacionados con este mito.
Incluye civilizaciones de todos los continentes posibles: América, Europa, Asia, África, Oceanía.
Busca especialmente civilizaciones sin contacto cultural conocido entre sí.

Para cada civilización proporciona:
- Nombre de la cultura EN ESPAÑOL (ej: "Grecia antigua", "Mesopotamia", "China antigua", "Pueblo Mapuche", "Egipto antiguo", "India védica", "Japón antiguo", "Pueblo Yoruba", "Pueblo Maorí", "Civilización Maya")
- Familia lingüística en español
- Latitud y longitud aproximadas del centro histórico (ej. Mesopotamia: 33.0, 44.0)
- Un resumen detallado y extenso de su versión específica (mínimo 80 palabras, EN ESPAÑOL). Incluye nombres propios de dioses, héroes o personajes del relato, títulos de los textos donde aparece, y detalles narrativos específicos.
- Periodo estimado del relato/texto
- MÚLTIPLES fuentes citables (mínimo 2): textos sagrados o primarios donde aparece el relato, libros académicos de referencia, artículos o estudios comparativos
- Tipo de cada fuente (primaria/academica/divulgativa/especulativa)
- Tradición interpretativa (academica/religiosa-tradicional/especulativa-paleocontacto)
- Motivos narrativos específicos (EN ESPAÑOL)

IMPORTANTE: TODOS los campos deben estar en ESPAÑOL. Incluye el MÁXIMO de civilizaciones posible (10 o más).
Responde SOLO con el objeto JSON, sin otro texto."""

EXPAND_CULTURE_TEMPLATE = """Investiga en profundidad el siguiente relato mitológico de una civilización específica:

Mito: "{myth_title}"
Civilización: "{culture_name}"

Proporciona información EXTENDIDA y DETALLADA sobre cómo esta civilización específica describe este mito.
Busca TODOS los textos, escritos, tradiciones orales y fuentes que mencionen este relato en esta cultura.
No te limites a un solo texto — incluye cada referencia que exista.

Responde con el mismo formato JSON pero con UN SOLO account para esta civilización, con:
- Resumen muy detallado y extenso (mínimo 150 palabras) que incluya todos los textos donde aparece, variantes del relato, nombres de personajes, contexto ritual/religioso
- TODAS las fuentes posibles (textos primarios, estudios académicos, traducciones, análisis comparativos)
- Todos los motivos narrativos identificables

IMPORTANTE: Todo en ESPAÑOL. Responde SOLO con el objeto JSON."""


def _get_client() -> Groq:
    return Groq(api_key=settings.groq_api_key)


def research_myth(topic: str) -> tuple[MythResearchResponse, dict]:
    client = _get_client()

    response = client.chat.completions.create(
        model=settings.groq_model,
        messages=[
            {"role": "system", "content": SYSTEM_INSTRUCTION},
            {"role": "user", "content": PROMPT_TEMPLATE.format(topic=topic)},
        ],
        response_format={"type": "json_object"},
        temperature=0.3,
        max_tokens=8000,
    )

    raw_text = response.choices[0].message.content
    raw_dict = json.loads(raw_text)
    validated = MythResearchResponse.model_validate(raw_dict)
    return validated, raw_dict


def expand_culture_myth(myth_title: str, culture_name: str) -> tuple[MythResearchResponse, dict]:
    client = _get_client()

    response = client.chat.completions.create(
        model=settings.groq_model,
        messages=[
            {"role": "system", "content": SYSTEM_INSTRUCTION},
            {"role": "user", "content": EXPAND_CULTURE_TEMPLATE.format(
                myth_title=myth_title,
                culture_name=culture_name,
            )},
        ],
        response_format={"type": "json_object"},
        temperature=0.3,
        max_tokens=4000,
    )

    raw_text = response.choices[0].message.content
    raw_dict = json.loads(raw_text)
    validated = MythResearchResponse.model_validate(raw_dict)
    return validated, raw_dict
