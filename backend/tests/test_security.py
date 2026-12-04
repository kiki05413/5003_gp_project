import pytest

from app.security import (
    TokenError,
    create_access_token,
    decode_access_token,
    hash_password,
    verify_password,
)


def test_password_hash_is_salted_and_verifiable() -> None:
    encoded_hash = hash_password("secure-demo-password")

    assert encoded_hash.startswith("scrypt$")
    assert verify_password("secure-demo-password", encoded_hash)
    assert not verify_password("wrong-password", encoded_hash)


def test_access_token_round_trip_and_signature_rejection() -> None:
    token = create_access_token(subject=7, role="PARENT", secret="test-secret", expires_minutes=5)

    assert decode_access_token(token, "test-secret")["sub"] == "7"
    with pytest.raises(TokenError):
        decode_access_token(token, "other-secret")
