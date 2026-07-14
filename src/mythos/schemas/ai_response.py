from pydantic import BaseModel, Field, field_validator

from mythos.models.enums import (
    YearCertainty,
    InterpretiveTradition,
    SourceType,
)


class SourceSchema(BaseModel):
    citation: str = Field(..., min_length=3)
    source_type: SourceType
    url: str | None = None


class AccountSchema(BaseModel):
    culture_name: str = Field(..., min_length=2)
    culture_language_family: str | None = None
    culture_period_start: int | None = None
    culture_period_end: int | None = None
    culture_latitude: float | None = None
    culture_longitude: float | None = None
    culture_description: str | None = None
    culture_characteristics: str | None = None
    culture_religion: str | None = None
    culture_notable_achievements: str | None = None
    summary: str = Field(..., min_length=50)
    year_min: int | None = None
    year_max: int | None = None
    year_certainty: YearCertainty = YearCertainty.BAJO
    interpretive_tradition: InterpretiveTradition
    sources: list[SourceSchema] = Field(..., min_length=1)
    motifs: list[str] = Field(default_factory=list)

    @field_validator("summary")
    @classmethod
    def validate_summary_substance(cls, v: str) -> str:
        if len(v.split()) < 10:
            raise ValueError("Summary must contain at least 10 words")
        return v


class MythResearchResponse(BaseModel):
    myth_title: str = Field(..., min_length=3)
    myth_description: str = Field(..., min_length=50)
    accounts: list[AccountSchema] = Field(..., min_length=1)
