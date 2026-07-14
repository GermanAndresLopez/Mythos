import json
from pathlib import Path

import pytest
from pydantic import ValidationError

from mythos.schemas.ai_response import MythResearchResponse, AccountSchema, SourceSchema


FIXTURES = Path(__file__).parent / "fixtures"


def load_fixture(name: str) -> dict:
    return json.loads((FIXTURES / name).read_text())


class TestMythResearchResponse:
    def test_valid_response_parses(self):
        data = load_fixture("sample_gemini_response.json")
        response = MythResearchResponse.model_validate(data)
        assert response.myth_title == "Diluvio universal"
        assert len(response.accounts) == 3

    def test_accounts_have_sources(self):
        data = load_fixture("sample_gemini_response.json")
        response = MythResearchResponse.model_validate(data)
        for account in response.accounts:
            assert len(account.sources) >= 1

    def test_accounts_have_motifs(self):
        data = load_fixture("sample_gemini_response.json")
        response = MythResearchResponse.model_validate(data)
        for account in response.accounts:
            assert len(account.motifs) >= 1

    def test_missing_myth_title_rejects(self):
        data = load_fixture("sample_gemini_response.json")
        del data["myth_title"]
        with pytest.raises(ValidationError):
            MythResearchResponse.model_validate(data)

    def test_short_myth_title_rejects(self):
        data = load_fixture("sample_gemini_response.json")
        data["myth_title"] = "ab"
        with pytest.raises(ValidationError):
            MythResearchResponse.model_validate(data)

    def test_short_myth_description_rejects(self):
        data = load_fixture("sample_gemini_response.json")
        data["myth_description"] = "Too short"
        with pytest.raises(ValidationError):
            MythResearchResponse.model_validate(data)

    def test_empty_accounts_rejects(self):
        data = load_fixture("sample_gemini_response.json")
        data["accounts"] = []
        with pytest.raises(ValidationError):
            MythResearchResponse.model_validate(data)


class TestAccountSchema:
    def test_missing_sources_rejects(self):
        with pytest.raises(ValidationError):
            AccountSchema(
                culture_name="Test Culture",
                summary="This is a test summary that has more than fifty characters for validation purposes and more words.",
                interpretive_tradition="academica",
                sources=[],
                motifs=["test"],
            )

    def test_short_summary_rejects(self):
        with pytest.raises(ValidationError):
            AccountSchema(
                culture_name="Test Culture",
                summary="Too short",
                interpretive_tradition="academica",
                sources=[{
                    "citation": "Valid citation text here",
                    "source_type": "academica",
                }],
            )

    def test_few_words_summary_rejects(self):
        with pytest.raises(ValidationError):
            AccountSchema(
                culture_name="Test Culture",
                summary="word1 word2 word3 word4 word5 word6 word7 word8 word9",
                interpretive_tradition="academica",
                sources=[{
                    "citation": "Valid citation text here",
                    "source_type": "academica",
                }],
            )

    def test_invalid_tradition_rejects(self):
        with pytest.raises(ValidationError):
            AccountSchema(
                culture_name="Test Culture",
                summary="This is a valid long summary with more than fifty characters and at least ten words for testing.",
                interpretive_tradition="invented-tradition",
                sources=[{
                    "citation": "Valid citation text here",
                    "source_type": "academica",
                }],
            )

    def test_valid_traditions_parse(self):
        base = {
            "culture_name": "Test Culture",
            "summary": "This is a valid long summary with more than fifty characters and at least ten words for testing.",
            "sources": [{"citation": "Valid citation text here", "source_type": "academica"}],
        }
        for tradition in ["academica", "religiosa-tradicional", "especulativa-paleocontacto"]:
            account = AccountSchema(**{**base, "interpretive_tradition": tradition})
            assert account.interpretive_tradition == tradition

    def test_year_certainty_defaults_to_bajo(self):
        account = AccountSchema(
            culture_name="Test Culture",
            summary="This is a valid long summary with more than fifty characters and at least ten words for testing.",
            interpretive_tradition="academica",
            sources=[{"citation": "Valid citation text here", "source_type": "academica"}],
        )
        assert account.year_certainty == "bajo"


class TestSourceSchema:
    def test_short_citation_rejects(self):
        with pytest.raises(ValidationError):
            SourceSchema(citation="short", source_type="academica")

    def test_invalid_source_type_rejects(self):
        with pytest.raises(ValidationError):
            SourceSchema(citation="Valid citation text here", source_type="invented")

    def test_valid_source_types_parse(self):
        for st in ["primaria", "academica", "divulgativa", "especulativa"]:
            source = SourceSchema(citation="Valid citation text here", source_type=st)
            assert source.source_type == st

    def test_url_is_optional(self):
        source = SourceSchema(citation="Valid citation text here", source_type="academica")
        assert source.url is None
