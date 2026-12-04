import pytest
from fastapi import HTTPException

from app.api.routes.parent import parent


@pytest.mark.parametrize("role", ["PARENT", "ADMIN"])
def test_parent_endpoints_allow_parent_and_admin_roles(role: str) -> None:
    assert parent({"id": 7, "role": role}) == 7


def test_parent_endpoints_reject_guest_role() -> None:
    with pytest.raises(HTTPException) as error:
        parent({"id": 7, "role": "GUEST"})

    assert error.value.status_code == 403
