import click
from rich.console import Console
from rich.table import Table

console = Console()


@click.group()
def main():
    """Mythos - Comparative Mythology Research Pipeline"""
    pass


@main.command()
@click.argument("topic")
def research(topic: str):
    """Research a mythological topic and store results in Supabase."""
    from mythos.services.research_pipeline import run_research_pipeline
    from mythos.db import get_supabase_client

    console.print(f"[bold blue]Researching:[/] {topic}")
    job_id = run_research_pipeline(topic)

    client = get_supabase_client()
    job = client.table("research_jobs").select("*").eq("id", job_id).execute()

    if job.data:
        status = job.data[0]["status"]
        if status == "completed":
            myth_id = job.data[0].get("myth_id")
            console.print(f"[bold green]Completed![/] Job: {job_id}")
            if myth_id:
                myth = client.table("myths").select("title").eq("id", myth_id).execute()
                if myth.data:
                    console.print(f"  Myth: {myth.data[0]['title']}")
                accounts = client.table("accounts").select("culture_id, summary").eq("myth_id", myth_id).execute()
                console.print(f"  Accounts found: {len(accounts.data)}")
        elif status == "needs_review":
            console.print(f"[bold yellow]Needs review.[/] Job: {job_id}")
            console.print(f"  Error: {job.data[0].get('error_message', 'Unknown')}")


@main.command()
def jobs():
    """List all research jobs and their statuses."""
    from mythos.db import get_supabase_client

    client = get_supabase_client()
    result = client.table("research_jobs").select("*").order("created_at", desc=True).execute()

    if not result.data:
        console.print("[yellow]No research jobs found.[/]")
        return

    table = Table(title="Research Jobs")
    table.add_column("Topic")
    table.add_column("Status")
    table.add_column("Created")
    table.add_column("Error")

    for row in result.data:
        table.add_row(
            row["myth_topic"],
            row["status"],
            row["created_at"][:19],
            (row.get("error_message") or "")[:60],
        )
    console.print(table)


@main.command()
@click.argument("query")
def search(query: str):
    """Semantic search across myths by text query."""
    from mythos.services.embedding_service import generate_embedding
    from mythos.db import get_supabase_client

    console.print(f"[bold blue]Searching:[/] {query}")
    embedding = generate_embedding(query)
    client = get_supabase_client()

    result = client.rpc("match_myths", {
        "query_embedding": embedding,
        "match_threshold": 0.5,
        "match_count": 5,
    }).execute()

    if not result.data:
        console.print("[yellow]No matching myths found.[/]")
        return

    table = Table(title="Search Results")
    table.add_column("Title")
    table.add_column("Similarity")
    table.add_column("Description")

    for myth in result.data:
        table.add_row(
            myth["title"],
            f"{myth['similarity']:.3f}",
            myth["description"][:120] + "...",
        )
    console.print(table)


if __name__ == "__main__":
    main()
