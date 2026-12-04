"""Apply ordered SQL migrations and seeds to PostgreSQL.

The runner is deliberately small: each migration is immutable, tracked by filename,
and executed in a PostgreSQL transaction. Later work adds richer migration helpers
without changing the applied-migration contract.
"""

from __future__ import annotations

from pathlib import Path

import psycopg

from app.bootstrap import ensure_seed_admin
from app.config import get_settings

PROJECT_ROOT = Path(__file__).resolve().parents[1]
MIGRATIONS_DIR = PROJECT_ROOT / "migrations"
SEEDS_DIR = PROJECT_ROOT / "seeds"


def database_url() -> str:
    """Use the same environment/.env resolution as the FastAPI application."""
    return get_settings().database_url


def sql_files(directory: Path) -> list[Path]:
    return sorted(path for path in directory.glob("*.sql") if path.is_file())


def ensure_migration_table(connection: psycopg.Connection) -> None:
    connection.execute(
        """
        CREATE TABLE IF NOT EXISTS schema_migrations (
            version VARCHAR(255) PRIMARY KEY,
            applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )
        """
    )


def apply_migrations(connection: psycopg.Connection) -> list[str]:
    ensure_migration_table(connection)
    applied = {row[0] for row in connection.execute("SELECT version FROM schema_migrations")}
    newly_applied: list[str] = []

    for migration in sql_files(MIGRATIONS_DIR):
        if migration.name in applied:
            continue
        connection.execute(migration.read_text(encoding="utf-8"))
        connection.execute("INSERT INTO schema_migrations (version) VALUES (%s)", (migration.name,))
        newly_applied.append(migration.name)
    return newly_applied


def apply_seeds(connection: psycopg.Connection) -> list[str]:
    applied: list[str] = []
    for seed in sql_files(SEEDS_DIR):
        connection.execute(seed.read_text(encoding="utf-8"))
        applied.append(seed.name)
    ensure_seed_admin(connection)
    return applied


def main() -> None:
    with psycopg.connect(database_url()) as connection:
        with connection.transaction():
            migrations = apply_migrations(connection)
            seeds = apply_seeds(connection)
    print(f"Applied migrations: {', '.join(migrations) or 'none'}")
    print(f"Applied seeds: {', '.join(seeds) or 'none'}")


if __name__ == "__main__":
    main()
