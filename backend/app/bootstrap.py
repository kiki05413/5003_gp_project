import psycopg

from app.config import get_settings
from app.security import hash_password


def ensure_seed_admin(connection: psycopg.Connection) -> None:
    """Create the documented local Demo administrator only when absent."""
    settings = get_settings()
    exists = connection.execute(
        "SELECT 1 FROM users WHERE username = %s", (settings.admin_username,)
    ).fetchone()
    if exists is None:
        connection.execute(
            """
            INSERT INTO users (username, display_name, password_hash, role)
            VALUES (%s, %s, %s, 'ADMIN')
            """,
            (
                settings.admin_username,
                settings.admin_display_name,
                hash_password(settings.admin_password),
            ),
        )
