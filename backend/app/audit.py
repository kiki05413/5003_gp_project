"""Write structured audit events for administrator-visible operation history."""

import json
from collections.abc import Mapping


def record_operation(
    connection,
    user: Mapping[str, object],
    action: str,
    resource_type: str,
    resource_id: int | None = None,
    details: Mapping[str, object] | None = None,
) -> None:
    connection.execute(
        """INSERT INTO operation_logs(
            actor_user_id, action, resource_type, resource_id, details
        ) VALUES(%s,%s,%s,%s,%s::jsonb)""",
        (
            int(user["id"]),
            action,
            resource_type,
            resource_id,
            json.dumps(dict(details or {}), ensure_ascii=False, default=str),
        ),
    )
