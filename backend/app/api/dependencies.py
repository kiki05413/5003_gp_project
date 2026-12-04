from typing import Annotated

import psycopg
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from app.config import get_settings
from app.db import get_connection
from app.security import TokenError, decode_access_token

Connection = Annotated[psycopg.Connection, Depends(get_connection)]
bearer_scheme = HTTPBearer(auto_error=False)


def _unauthorized() -> HTTPException:
    return HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Authentication is required.",
        headers={"WWW-Authenticate": "Bearer"},
    )


def get_current_user(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer_scheme)],
    connection: Connection,
) -> dict[str, object]:
    if credentials is None:
        raise _unauthorized()
    try:
        claims = decode_access_token(credentials.credentials, get_settings().jwt_secret)
        user_id = int(claims["sub"])
    except (TokenError, ValueError) as error:
        raise _unauthorized() from error

    user = connection.execute(
        """
        SELECT id, username, display_name, role, is_active
        FROM users WHERE id = %s
        """,
        (user_id,),
    ).fetchone()
    if user is None or not user["is_active"]:
        raise _unauthorized()
    return user


CurrentUser = Annotated[dict[str, object], Depends(get_current_user)]


def require_admin(user: CurrentUser) -> dict[str, object]:
    if user["role"] != "ADMIN":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Administrator role is required.",
        )
    return user


AdminUser = Annotated[dict[str, object], Depends(require_admin)]
