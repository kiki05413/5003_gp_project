import re

import psycopg
from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel, Field, field_validator

from app.api.dependencies import Connection, CurrentUser
from app.audit import record_operation
from app.config import get_settings
from app.security import create_access_token, hash_password, verify_password

router = APIRouter(prefix="/auth", tags=["authentication"])
USERNAME_PATTERN = re.compile(r"^[a-zA-Z0-9_-]{2,50}$")


class RegisterRequest(BaseModel):
    username: str = Field(min_length=2, max_length=50)
    display_name: str = Field(min_length=1, max_length=100)
    password: str = Field(min_length=8, max_length=128)

    @field_validator("username")
    @classmethod
    def validate_username(cls, value: str) -> str:
        normalized = value.strip().lower()
        if not USERNAME_PATTERN.fullmatch(normalized):
            raise ValueError("Username must contain only letters, digits, hyphens, or underscores.")
        return normalized

    @field_validator("display_name")
    @classmethod
    def normalize_display_name(cls, value: str) -> str:
        normalized = value.strip()
        if not normalized:
            raise ValueError("Display name cannot be blank.")
        return normalized


class LoginRequest(BaseModel):
    username: str = Field(min_length=2, max_length=50)
    password: str = Field(min_length=1, max_length=128)


class UserResponse(BaseModel):
    id: int
    username: str
    display_name: str
    role: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


def user_response(user: dict[str, object]) -> UserResponse:
    return UserResponse(
        id=int(user["id"]),
        username=str(user["username"]),
        display_name=str(user["display_name"]),
        role=str(user["role"]),
    )


def issue_token(user: dict[str, object]) -> TokenResponse:
    settings = get_settings()
    return TokenResponse(
        access_token=create_access_token(
            subject=int(user["id"]),
            role=str(user["role"]),
            secret=settings.jwt_secret,
            expires_minutes=settings.jwt_expire_minutes,
        ),
        user=user_response(user),
    )


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def register(payload: RegisterRequest, connection: Connection) -> TokenResponse:
    try:
        user = connection.execute(
            """
            INSERT INTO users (username, display_name, password_hash, role)
            VALUES (%s, %s, %s, 'PARENT')
            RETURNING id, username, display_name, role
            """,
            (payload.username, payload.display_name, hash_password(payload.password)),
        ).fetchone()
        record_operation(connection, user, "REGISTER_ACCOUNT", "USER", int(user["id"]))
        connection.commit()
    except psycopg.errors.UniqueViolation as error:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Username is already registered.",
        ) from error
    assert user is not None
    return issue_token(user)


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest, connection: Connection) -> TokenResponse:
    user = connection.execute(
        """
        SELECT id, username, display_name, password_hash, role, is_active
        FROM users WHERE username = %s
        """,
        (payload.username.strip().lower(),),
    ).fetchone()
    password_is_valid = user is not None and verify_password(
        payload.password, str(user["password_hash"])
    )
    if user is None or not user["is_active"] or not password_is_valid:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username or password.",
        )
    return issue_token(user)


@router.get("/me", response_model=UserResponse)
def me(user: CurrentUser) -> UserResponse:
    return user_response(user)
