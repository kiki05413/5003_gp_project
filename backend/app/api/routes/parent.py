# ruff: noqa: E501
from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel, Field

from app.api.dependencies import Connection, CurrentUser
from app.audit import record_operation
from app.localization import estate_name_en

router = APIRouter(prefix="/me", tags=["parent"])


class Feedback(BaseModel):
    level: str = Field(pattern="^(HIGH|MEDIUM|LOW)$")
    reason: str = Field(min_length=3, max_length=1000)


def parent(user: CurrentUser) -> int:
    if user["role"] not in {"PARENT", "ADMIN"}:
        raise HTTPException(403, "Parent or administrator role is required.")
    return int(user["id"])


@router.get("/favorites")
def favorites(user: CurrentUser, connection: Connection):
    rows = list(
        connection.execute(
            """SELECT e.id,e.name_zh,e.name_en,r.code AS region_code,r.name_zh AS region_name,r.name_en AS region_name_en,
                COALESCE(MIN(pl.price_hkd), 0) AS lowest_matching_price,
                COUNT(pl.id) AS matching_listing_count
            FROM favorites f JOIN estates e ON e.id=f.estate_id
            JOIN regions r ON r.id=e.region_id
            LEFT JOIN property_listings pl ON pl.estate_id=e.id AND pl.status='ACTIVE'
            WHERE f.user_id=%s
            GROUP BY e.id,r.code,r.name_zh,r.name_en,f.created_at ORDER BY f.created_at DESC""",
            (parent(user),),
        ).fetchall()
    )
    for row in rows:
        row["name_en"] = row["name_en"] or estate_name_en(row["name_zh"])
        row["region_name_en"] = row["region_name_en"] or row["region_name"]
    return rows


@router.post("/favorites/{estate_id}", status_code=status.HTTP_201_CREATED)
def add_favorite(estate_id: int, user: CurrentUser, connection: Connection):
    row = connection.execute(
        """INSERT INTO favorites(user_id,estate_id)
        SELECT %s,id FROM estates WHERE id=%s AND is_active=true
        ON CONFLICT DO NOTHING RETURNING estate_id""",
        (parent(user), estate_id),
    ).fetchone()
    exists = connection.execute(
        "SELECT 1 FROM favorites WHERE user_id=%s AND estate_id=%s",
        (parent(user), estate_id),
    ).fetchone()
    if row is None and exists is None:
        raise HTTPException(404, "The selected estate is no longer available.")
    record_operation(connection, user, "ADD_FAVORITE", "ESTATE", estate_id)
    connection.commit()
    return {"estate_id": estate_id}


@router.delete("/favorites/{estate_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_favorite(estate_id: int, user: CurrentUser, connection: Connection):
    connection.execute(
        "DELETE FROM favorites WHERE user_id=%s AND estate_id=%s", (parent(user), estate_id)
    )
    record_operation(connection, user, "REMOVE_FAVORITE", "ESTATE", estate_id)
    connection.commit()


@router.get("/compare")
def compare(estate_ids: str, user: CurrentUser, connection: Connection):
    ids = [int(x) for x in estate_ids.split(",") if x.isdigit()]
    if len(ids) != 2 or len(set(ids)) != 2:
        raise HTTPException(422, "Exactly two distinct estate IDs are required.")
    rows = list(
        connection.execute(
            "SELECT e.id,e.name_zh,e.name_en,r.name_zh AS region_name,r.name_en AS region_name_en FROM estates e JOIN regions r ON r.id=e.region_id JOIN favorites f ON f.estate_id=e.id WHERE f.user_id=%s AND e.id=ANY(%s)",
            (parent(user), ids),
        ).fetchall()
    )
    if len(rows) != 2:
        raise HTTPException(403, "Both estates must be favorites.")
    for row in rows:
        row["name_en"] = row.get("name_en") or estate_name_en(row["name_zh"])
        row["region_name_en"] = row.get("region_name_en") or row["region_name"]
    return rows


@router.get("/estates/{estate_id}/credibility-feedback")
def get_feedback(estate_id: int, user: CurrentUser, connection: Connection):
    return (
        connection.execute(
            "SELECT level,reason,status,updated_at FROM credibility_feedbacks WHERE parent_id=%s AND estate_id=%s",
            (parent(user), estate_id),
        ).fetchone()
        or {}
    )


@router.put("/estates/{estate_id}/credibility-feedback")
def put_feedback(estate_id: int, payload: Feedback, user: CurrentUser, connection: Connection):
    connection.execute(
        "INSERT INTO credibility_feedbacks(parent_id,estate_id,level,reason,status) VALUES(%s,%s,%s,%s,'PENDING') ON CONFLICT(parent_id,estate_id) DO UPDATE SET level=EXCLUDED.level,reason=EXCLUDED.reason,status='PENDING',updated_at=now()",
        (parent(user), estate_id, payload.level, payload.reason),
    )
    record_operation(
        connection,
        user,
        "SUBMIT_CREDIBILITY_FEEDBACK",
        "ESTATE",
        estate_id,
        {"level": payload.level},
    )
    connection.commit()
    return {"status": "PENDING"}
