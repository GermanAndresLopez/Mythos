import uuid

from pydantic import ValidationError

from mythos.db import get_supabase_client
from mythos.schemas.ai_response import MythResearchResponse, AccountSchema
from mythos.services.gemini_client import research_myth, expand_culture_myth
from mythos.services.embedding_service import generate_embeddings_batch


def _new_id() -> str:
    return str(uuid.uuid4())


def create_research_job(topic: str) -> str:
    client = get_supabase_client()
    job_id = _new_id()
    client.table("research_jobs").insert({
        "id": job_id,
        "myth_topic": topic,
        "status": "pending",
    }).execute()
    return job_id


def update_job_status(job_id: str, status: str, **kwargs) -> None:
    client = get_supabase_client()
    client.table("research_jobs").update({"status": status, **kwargs}).eq("id", job_id).execute()


def _make_point_wkt(lat: float, lng: float) -> str:
    return f"SRID=4326;POINT({lng} {lat})"


def find_or_create_culture(account_data: AccountSchema) -> str:
    client = get_supabase_client()
    result = client.table("cultures").select("id, center_point, description").eq("name", account_data.culture_name).execute()
    if result.data:
        culture = result.data[0]
        updates = {}
        if not culture.get("center_point") and account_data.culture_latitude and account_data.culture_longitude:
            updates["center_point"] = _make_point_wkt(account_data.culture_latitude, account_data.culture_longitude)
        if not culture.get("description") and account_data.culture_description:
            updates["description"] = account_data.culture_description
            if account_data.culture_characteristics:
                updates["characteristics"] = account_data.culture_characteristics
            if account_data.culture_religion:
                updates["religion"] = account_data.culture_religion
            if account_data.culture_notable_achievements:
                updates["notable_achievements"] = account_data.culture_notable_achievements
        if updates:
            client.table("cultures").update(updates).eq("id", culture["id"]).execute()
        return culture["id"]

    culture_id = _new_id()
    row = {
        "id": culture_id,
        "name": account_data.culture_name,
        "period_start": account_data.culture_period_start,
        "period_end": account_data.culture_period_end,
        "language_family": account_data.culture_language_family,
    }
    if account_data.culture_latitude and account_data.culture_longitude:
        row["center_point"] = _make_point_wkt(account_data.culture_latitude, account_data.culture_longitude)
    if account_data.culture_description:
        row["description"] = account_data.culture_description
    if account_data.culture_characteristics:
        row["characteristics"] = account_data.culture_characteristics
    if account_data.culture_religion:
        row["religion"] = account_data.culture_religion
    if account_data.culture_notable_achievements:
        row["notable_achievements"] = account_data.culture_notable_achievements
    client.table("cultures").insert(row).execute()
    return culture_id


def find_or_create_myth(research: MythResearchResponse, embedding: list[float]) -> str:
    client = get_supabase_client()
    result = client.table("myths").select("id").eq("title", research.myth_title).execute()
    if result.data:
        return result.data[0]["id"]

    myth_id = _new_id()
    client.table("myths").insert({
        "id": myth_id,
        "title": research.myth_title,
        "description": research.myth_description,
        "embedding": embedding,
    }).execute()
    return myth_id


def find_or_create_motif(name: str) -> str:
    client = get_supabase_client()
    normalized = name.strip().lower()
    result = client.table("motifs").select("id").eq("name", normalized).execute()
    if result.data:
        return result.data[0]["id"]

    motif_id = _new_id()
    client.table("motifs").insert({"id": motif_id, "name": normalized}).execute()
    return motif_id


def insert_account_with_sources(
    myth_id: str,
    culture_id: str,
    account_data: AccountSchema,
    embedding: list[float],
) -> str:
    client = get_supabase_client()
    account_id = _new_id()

    client.table("accounts").insert({
        "id": account_id,
        "culture_id": culture_id,
        "myth_id": myth_id,
        "summary": account_data.summary,
        "year_min": account_data.year_min,
        "year_max": account_data.year_max,
        "year_certainty": account_data.year_certainty.value,
        "interpretive_tradition": account_data.interpretive_tradition.value,
        "embedding": embedding,
    }).execute()

    for source in account_data.sources:
        client.table("sources").insert({
            "id": _new_id(),
            "account_id": account_id,
            "citation": source.citation,
            "source_type": source.source_type.value,
            "url": source.url,
        }).execute()

    for motif_name in account_data.motifs:
        motif_id = find_or_create_motif(motif_name)
        client.table("account_motifs").insert({
            "account_id": account_id,
            "motif_id": motif_id,
        }).execute()

    return account_id


def execute_research_job(job_id: str, topic: str) -> None:
    raw_dict = None

    try:
        update_job_status(job_id, "researching")
        validated_response, raw_dict = research_myth(topic)
        update_job_status(job_id, "researching", raw_response=raw_dict)
    except ValidationError as e:
        update_job_status(
            job_id, "needs_review",
            error_message=f"Pydantic validation failed: {e}",
            raw_response=raw_dict,
        )
        return
    except Exception as e:
        update_job_status(job_id, "needs_review", error_message=f"Pipeline error: {e}")
        return

    try:
        texts_to_embed = [f"{validated_response.myth_title}: {validated_response.myth_description}"]
        for account_data in validated_response.accounts:
            texts_to_embed.append(account_data.summary)
        all_embeddings = generate_embeddings_batch(texts_to_embed)

        myth_embedding = all_embeddings[0]
        account_embeddings = all_embeddings[1:]

        myth_id = find_or_create_myth(validated_response, myth_embedding)
        update_job_status(job_id, "researching", myth_id=myth_id)

        for account_data, embedding in zip(validated_response.accounts, account_embeddings):
            culture_id = find_or_create_culture(account_data)

            existing = (
                get_supabase_client()
                .table("accounts")
                .select("id")
                .eq("culture_id", culture_id)
                .eq("myth_id", myth_id)
                .execute()
            )
            if existing.data:
                continue

            insert_account_with_sources(myth_id, culture_id, account_data, embedding)

        from mythos.services.hypothesis_service import calculate_hypothesis
        try:
            calculate_hypothesis(myth_id)
        except Exception:
            pass

        update_job_status(job_id, "completed", myth_id=myth_id)
    except Exception as e:
        update_job_status(job_id, "needs_review", error_message=f"Database insertion error: {e}")


def execute_expand_culture(job_id: str, myth_title: str, culture_name: str, myth_id: str) -> None:
    raw_dict = None

    try:
        update_job_status(job_id, "researching", myth_id=myth_id)
        validated_response, raw_dict = expand_culture_myth(myth_title, culture_name)
        update_job_status(job_id, "researching", raw_response=raw_dict)
    except ValidationError as e:
        update_job_status(
            job_id, "needs_review",
            error_message=f"Pydantic validation failed: {e}",
            raw_response=raw_dict,
        )
        return
    except Exception as e:
        update_job_status(job_id, "needs_review", error_message=f"Pipeline error: {e}")
        return

    try:
        texts_to_embed = [a.summary for a in validated_response.accounts]
        if not texts_to_embed:
            update_job_status(job_id, "completed", myth_id=myth_id)
            return

        account_embeddings = generate_embeddings_batch(texts_to_embed)

        for account_data, embedding in zip(validated_response.accounts, account_embeddings):
            culture_id = find_or_create_culture(account_data)

            existing = (
                get_supabase_client()
                .table("accounts")
                .select("id")
                .eq("culture_id", culture_id)
                .eq("myth_id", myth_id)
                .execute()
            )
            if existing.data:
                get_supabase_client().table("accounts").update({
                    "summary": account_data.summary,
                    "embedding": embedding,
                }).eq("id", existing.data[0]["id"]).execute()

                get_supabase_client().table("sources").delete().eq(
                    "account_id", existing.data[0]["id"]
                ).execute()
                for source in account_data.sources:
                    get_supabase_client().table("sources").insert({
                        "id": _new_id(),
                        "account_id": existing.data[0]["id"],
                        "citation": source.citation,
                        "source_type": source.source_type.value,
                        "url": source.url,
                    }).execute()
            else:
                insert_account_with_sources(myth_id, culture_id, account_data, embedding)

        from mythos.services.hypothesis_service import calculate_hypothesis
        try:
            calculate_hypothesis(myth_id)
        except Exception:
            pass

        update_job_status(job_id, "completed", myth_id=myth_id)
    except Exception as e:
        update_job_status(job_id, "needs_review", error_message=f"Database insertion error: {e}")


def run_research_pipeline(topic: str) -> str:
    job_id = create_research_job(topic)
    execute_research_job(job_id, topic)
    return job_id
