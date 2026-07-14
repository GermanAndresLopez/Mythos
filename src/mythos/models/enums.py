from enum import StrEnum


class YearCertainty(StrEnum):
    ALTO = "alto"
    MEDIO = "medio"
    BAJO = "bajo"


class InterpretiveTradition(StrEnum):
    ACADEMICA = "academica"
    RELIGIOSA_TRADICIONAL = "religiosa-tradicional"
    ESPECULATIVA_PALEOCONTACTO = "especulativa-paleocontacto"


class SourceType(StrEnum):
    PRIMARIA = "primaria"
    ACADEMICA = "academica"
    DIVULGATIVA = "divulgativa"
    ESPECULATIVA = "especulativa"


class ResearchJobStatus(StrEnum):
    PENDING = "pending"
    RESEARCHING = "researching"
    NEEDS_REVIEW = "needs_review"
    COMPLETED = "completed"
