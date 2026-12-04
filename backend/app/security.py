import base64
import hashlib
import hmac
import json
import secrets
from datetime import UTC, datetime, timedelta


class TokenError(ValueError):
    """The supplied access token is malformed, expired, or unauthentic."""


def _b64encode(value: bytes) -> str:
    return base64.urlsafe_b64encode(value).rstrip(b"=").decode("ascii")


def _b64decode(value: str) -> bytes:
    return base64.urlsafe_b64decode(value + "=" * (-len(value) % 4))


def hash_password(password: str) -> str:
    salt = secrets.token_bytes(16)
    digest = hashlib.scrypt(password.encode("utf-8"), salt=salt, n=2**14, r=8, p=1)
    return f"scrypt$16384$8$1${_b64encode(salt)}${_b64encode(digest)}"


def verify_password(password: str, encoded_hash: str) -> bool:
    try:
        algorithm, n_value, r_value, p_value, salt_value, digest_value = encoded_hash.split("$")
        if algorithm != "scrypt":
            return False
        digest = hashlib.scrypt(
            password.encode("utf-8"),
            salt=_b64decode(salt_value),
            n=int(n_value),
            r=int(r_value),
            p=int(p_value),
        )
        return hmac.compare_digest(digest, _b64decode(digest_value))
    except (TypeError, ValueError):
        return False


def create_access_token(subject: int, role: str, secret: str, expires_minutes: int) -> str:
    header = _b64encode(json.dumps({"alg": "HS256", "typ": "JWT"}).encode("utf-8"))
    payload = _b64encode(
        json.dumps(
            {
                "sub": str(subject),
                "role": role,
                "exp": int((datetime.now(UTC) + timedelta(minutes=expires_minutes)).timestamp()),
            },
            separators=(",", ":"),
        ).encode("utf-8")
    )
    signing_input = f"{header}.{payload}".encode("ascii")
    signature = _b64encode(hmac.new(secret.encode("utf-8"), signing_input, hashlib.sha256).digest())
    return f"{header}.{payload}.{signature}"


def decode_access_token(token: str, secret: str) -> dict[str, object]:
    try:
        header, payload, signature = token.split(".")
        signing_input = f"{header}.{payload}".encode("ascii")
        expected = hmac.new(secret.encode("utf-8"), signing_input, hashlib.sha256).digest()
        if not hmac.compare_digest(expected, _b64decode(signature)):
            raise TokenError("Invalid signature")
        claims = json.loads(_b64decode(payload))
        if not isinstance(claims.get("sub"), str) or not isinstance(claims.get("role"), str):
            raise TokenError("Missing subject or role")
        if int(claims["exp"]) <= int(datetime.now(UTC).timestamp()):
            raise TokenError("Expired token")
        return claims
    except (KeyError, TypeError, ValueError, json.JSONDecodeError) as error:
        if isinstance(error, TokenError):
            raise
        raise TokenError("Malformed token") from error
