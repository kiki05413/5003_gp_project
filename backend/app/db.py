from collections.abc import Generator

import psycopg
from psycopg.rows import dict_row

from app.config import get_settings


def get_connection() -> Generator[psycopg.Connection[dict], None, None]:
    """Provide one transaction-scoped PostgreSQL connection per request."""
    with psycopg.connect(get_settings().database_url, row_factory=dict_row) as connection:
        yield connection
