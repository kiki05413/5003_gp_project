# ruff: noqa: E501
import json
import random
from typing import Literal

import psycopg
from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel, Field, model_validator

from app.api.dependencies import AdminUser, Connection
from app.audit import record_operation
from app.geo import refresh_estate_mtr_distances
from app.localization import address_en, estate_name_en
from app.simulation import EstateSeed, build_preview, preview_payload

router = APIRouter(prefix="/admin", tags=["administration"])


@router.get("/bootstrap")
def admin_bootstrap(user: AdminUser) -> dict[str, str]:
    return {"message": f"Administrator access granted for {user['display_name']}."}


@router.get("/credibility-feedbacks")
def list_feedbacks(_: AdminUser, connection: Connection):
    rows = list(
        connection.execute(
            "SELECT f.id,f.level,f.reason,f.status,e.name_zh,e.name_en,p.display_name FROM credibility_feedbacks f JOIN estates e ON e.id=f.estate_id JOIN users p ON p.id=f.parent_id ORDER BY f.updated_at DESC"
        ).fetchall()
    )
    for row in rows:
        row["name_en"] = row["name_en"] or estate_name_en(row["name_zh"])
    return rows


@router.post("/credibility-feedbacks/{feedback_id}/review")
def review_feedback(feedback_id: int, decision: str, user: AdminUser, connection: Connection):
    if decision not in {"APPROVED", "REJECTED"}:
        raise HTTPException(422, "Decision must be APPROVED or REJECTED.")
    feedback = connection.execute(
        "SELECT estate_id,level,reason,status FROM credibility_feedbacks WHERE id=%s FOR UPDATE",
        (feedback_id,),
    ).fetchone()
    if feedback is None:
        raise HTTPException(404, "Feedback not found.")
    if feedback["status"] != "PENDING":
        raise HTTPException(409, "Only pending feedback can be reviewed.")
    connection.execute(
        "UPDATE credibility_feedbacks SET status=%s,updated_at=now() WHERE id=%s",
        (decision, feedback_id),
    )
    # An approved parent signal becomes the current public credibility revision.
    # It is written in the same transaction as the review decision, so the detail
    # page can never observe an approved-but-unpublished state.
    if decision == "APPROVED":
        connection.execute(
            "UPDATE credibility_revisions SET is_current=false WHERE estate_id=%s AND is_current=true",
            (feedback["estate_id"],),
        )
        connection.execute(
            """INSERT INTO credibility_revisions(estate_id,level,reason,published_by_user_id)
            VALUES(%s,%s,%s,%s)""",
            (feedback["estate_id"], feedback["level"], feedback["reason"], int(user["id"])),
        )
    record_operation(
        connection,
        user,
        "REVIEW_CREDIBILITY_FEEDBACK",
        "CREDIBILITY_FEEDBACK",
        feedback_id,
        {"decision": decision, "estate_id": int(feedback["estate_id"])},
    )
    connection.commit()
    return {"status": decision, "published": decision == "APPROVED"}


class Revision(BaseModel):
    level: str = Field(pattern="^(HIGH|MEDIUM|LOW)$")
    reason: str = Field(min_length=3, max_length=1000)


class ListingInput(BaseModel):
    listing_type: Literal["RENT", "SALE"]
    price_hkd: int = Field(gt=0)
    saleable_area_sqft: int | None = Field(default=None, gt=0)
    bedrooms: int | None = Field(default=None, ge=0, le=10)
    building_age: int | None = Field(default=None, ge=0, le=150)


class EstateUpdate(BaseModel):
    name_zh: str = Field(min_length=1, max_length=150)
    name_en: str | None = Field(default=None, max_length=150)
    address_text: str | None = None
    region_code: str = Field(min_length=2, max_length=20)
    school_net_code: str = Field(min_length=1, max_length=20)
    admission_year: int = Field(default=2026, ge=2020, le=2100)
    education_stage: Literal["PRIMARY", "SECONDARY"] = "PRIMARY"
    is_active: bool = True
    listings: list[ListingInput] = Field(min_length=1, max_length=20)


class UserStatusUpdate(BaseModel):
    is_active: bool


def resolve_catalog_scope(
    connection: Connection, region_code: str, school_net_code: str, admission_year: int,
    education_stage: str = "PRIMARY",
) -> dict[str, int]:
    row = connection.execute(
        """SELECT r.id AS region_id, snv.id AS version_id
        FROM regions r CROSS JOIN school_nets sn
        JOIN school_net_versions snv ON snv.school_net_id = sn.id
        WHERE r.code = %s AND sn.net_code = %s AND sn.education_stage = %s
          AND snv.admission_year = %s""",
        (region_code.upper(), school_net_code, education_stage, admission_year),
    ).fetchone()
    if row is None:
        raise HTTPException(
            status_code=422, detail="Region, school net, or admission year is unavailable."
        )
    return {"region_id": int(row["region_id"]), "version_id": int(row["version_id"])}


def attach_related_secondary_nets(
    connection: Connection,
    estate_id: int,
    region_code: str,
    admission_year: int,
    user_id: int,
) -> None:
    """Attach the region's secondary allocation nets to a primary estate.

    The mapping table is intentionally one-to-many: a generated estate keeps
    its selected Primary One net and also receives the applicable Secondary
    One nets for the same broad region. If the requested year has no secondary
    catalogue, the latest available secondary catalogue is used.
    """
    prefix = {"HKI": "HK%", "KLN": "KL%", "NT": "NT%"}.get(region_code.upper())
    if prefix is None:
        return
    rows = connection.execute(
        """SELECT snv.id AS version_id
        FROM school_net_versions snv JOIN school_nets sn ON sn.id=snv.school_net_id
        WHERE sn.education_stage='SECONDARY' AND sn.net_code LIKE %s AND snv.admission_year=%s
        ORDER BY sn.net_code""",
        (prefix, admission_year),
    ).fetchall()
    if not rows:
        rows = connection.execute(
            """SELECT snv.id AS version_id
            FROM school_net_versions snv JOIN school_nets sn ON sn.id=snv.school_net_id
            WHERE sn.education_stage='SECONDARY' AND sn.net_code LIKE %s
              AND snv.admission_year=(SELECT MAX(snv2.admission_year) FROM school_net_versions snv2 JOIN school_nets sn2 ON sn2.id=snv2.school_net_id WHERE sn2.education_stage='SECONDARY')
            ORDER BY sn.net_code""",
            (prefix,),
        ).fetchall()
    for row in rows:
        connection.execute(
            """INSERT INTO estate_school_net_mappings(
                estate_id,school_net_version_id,mapping_status,scope_note,verification_reason,created_by_user_id
            ) VALUES(%s,%s,'VERIFIED','Secondary One regional association','Generated as a one-to-many education mapping for local Demo.',%s)
            ON CONFLICT (estate_id,school_net_version_id) DO NOTHING""",
            (estate_id, row["version_id"], user_id),
        )


@router.post("/estates/{estate_id}/credibility-revisions")
def publish_revision(estate_id: int, payload: Revision, user: AdminUser, connection: Connection):
    connection.execute(
        "UPDATE credibility_revisions SET is_current=false WHERE estate_id=%s AND is_current=true",
        (estate_id,),
    )
    row = connection.execute(
        "INSERT INTO credibility_revisions(estate_id,level,reason,published_by_user_id) VALUES(%s,%s,%s,%s) RETURNING id",
        (estate_id, payload.level, payload.reason, int(user["id"])),
    ).fetchone()
    record_operation(
        connection,
        user,
        "PUBLISH_CREDIBILITY",
        "ESTATE",
        estate_id,
        {"level": payload.level, "reason": payload.reason},
    )
    connection.commit()
    return {"id": row["id"], "level": payload.level, "reason": payload.reason}


@router.get("/estates")
def list_estates(_: AdminUser, connection: Connection):
    rows = list(
        connection.execute(
            """SELECT e.id,e.name_zh,e.name_en,e.address_text,e.is_active,e.is_simulated,
                r.code AS region_code,r.name_zh AS region_name,r.name_en AS region_name_en,
                COALESCE(MIN(sn.net_code) FILTER (WHERE sn.education_stage='PRIMARY'), MIN(sn.net_code), '') AS school_net_code,
                COALESCE(MIN(snv.admission_year) FILTER (WHERE sn.education_stage='PRIMARY'), MIN(snv.admission_year), 2026) AS admission_year,
                COALESCE(MIN(sn.education_stage) FILTER (WHERE sn.education_stage='PRIMARY'), MIN(sn.education_stage), 'PRIMARY') AS education_stage,
                COALESCE((SELECT jsonb_agg(jsonb_build_object(
                    'listing_type',pl.listing_type,'price_hkd',pl.price_hkd,
                    'saleable_area_sqft',pl.saleable_area_sqft,'bedrooms',pl.bedrooms,
                    'building_age',pl.building_age
                ) ORDER BY pl.id) FROM property_listings pl WHERE pl.estate_id=e.id), '[]'::jsonb) AS listings
            FROM estates e
            JOIN regions r ON r.id=e.region_id
            LEFT JOIN estate_school_net_mappings m ON m.estate_id=e.id
            LEFT JOIN school_net_versions snv ON snv.id=m.school_net_version_id
            LEFT JOIN school_nets sn ON sn.id=snv.school_net_id
            GROUP BY e.id,r.code,r.name_zh,r.name_en ORDER BY e.updated_at DESC,e.id DESC"""
        ).fetchall()
    )
    for row in rows:
        row["name_en"] = row["name_en"] or estate_name_en(row["name_zh"])
        row["address_text_en"] = address_en(row["address_text"])
        row["region_name_en"] = row["region_name_en"] or row["region_name"]
    return rows


@router.put("/estates/{estate_id}")
def update_estate(
    estate_id: int, payload: EstateUpdate, user: AdminUser, connection: Connection
):
    scope = resolve_catalog_scope(
        connection, payload.region_code, payload.school_net_code, payload.admission_year, payload.education_stage
    )
    district = connection.execute(
        "SELECT id FROM districts WHERE region_id=%s ORDER BY sort_order LIMIT 1",
        (scope["region_id"],),
    ).fetchone()
    try:
        updated = connection.execute(
            """UPDATE estates SET region_id=%s,district_id=%s,name_zh=%s,name_en=%s,
                address_text=%s,is_active=%s,updated_at=now() WHERE id=%s RETURNING id""",
            (
                scope["region_id"],
                district["id"] if district else None,
                payload.name_zh.strip(),
                payload.name_en.strip() if payload.name_en else None,
                payload.address_text.strip() if payload.address_text else None,
                payload.is_active,
                estate_id,
            ),
        ).fetchone()
        if updated is None:
            raise HTTPException(404, "Estate not found.")
        connection.execute("DELETE FROM estate_school_net_mappings WHERE estate_id=%s", (estate_id,))
        connection.execute(
            """INSERT INTO estate_school_net_mappings(
                estate_id,school_net_version_id,mapping_status,verification_reason,created_by_user_id
            ) VALUES(%s,%s,'VERIFIED','Updated in administrator workspace.',%s)""",
            (estate_id, scope["version_id"], int(user["id"])),
        )
        attach_related_secondary_nets(connection, estate_id, payload.region_code, payload.admission_year, int(user["id"]))
        connection.execute("DELETE FROM property_listings WHERE estate_id=%s", (estate_id,))
        for listing in payload.listings:
            connection.execute(
                """INSERT INTO property_listings(
                    estate_id,listing_type,price_hkd,saleable_area_sqft,bedrooms,building_age,is_simulated
                ) VALUES(%s,%s,%s,%s,%s,%s,true)""",
                (
                    estate_id,
                    listing.listing_type,
                    listing.price_hkd,
                    listing.saleable_area_sqft,
                    listing.bedrooms,
                    listing.building_age,
                ),
            )
        record_operation(
            connection,
            user,
            "UPDATE_ESTATE",
            "ESTATE",
            estate_id,
            {"name_zh": payload.name_zh.strip(), "listing_count": len(payload.listings)},
        )
        connection.commit()
    except psycopg.errors.UniqueViolation as error:
        connection.rollback()
        raise HTTPException(409, "An estate with this name already exists in that region.") from error
    return {"id": estate_id, "status": "updated"}


@router.delete("/estates/{estate_id}", status_code=204)
def delete_estate(estate_id: int, user: AdminUser, connection: Connection) -> None:
    connection.execute("DELETE FROM credibility_feedbacks WHERE estate_id=%s", (estate_id,))
    connection.execute("DELETE FROM credibility_revisions WHERE estate_id=%s", (estate_id,))
    deleted = connection.execute("DELETE FROM estates WHERE id=%s RETURNING id", (estate_id,)).fetchone()
    if deleted is None:
        connection.rollback()
        raise HTTPException(404, "Estate not found.")
    record_operation(connection, user, "DELETE_ESTATE", "ESTATE", estate_id)
    connection.commit()


@router.get("/users")
def list_users(_: AdminUser, connection: Connection):
    return list(
        connection.execute(
            """SELECT u.id,u.username,u.display_name,u.role,u.is_active,u.created_at,
                (SELECT COUNT(*) FROM favorites f WHERE f.user_id=u.id) AS favorite_count,
                (SELECT COUNT(*) FROM credibility_feedbacks f WHERE f.parent_id=u.id) AS feedback_count,
                (SELECT COUNT(*) FROM simulation_jobs j WHERE j.requested_by_user_id=u.id) AS simulation_count
            FROM users u ORDER BY u.created_at DESC,u.id DESC"""
        ).fetchall()
    )


@router.patch("/users/{user_id}")
def update_user_status(
    user_id: int, payload: UserStatusUpdate, user: AdminUser, connection: Connection
):
    if user_id == int(user["id"]) and not payload.is_active:
        raise HTTPException(422, "You cannot deactivate the account currently in use.")
    updated = connection.execute(
        "UPDATE users SET is_active=%s,updated_at=now() WHERE id=%s RETURNING id,is_active",
        (payload.is_active, user_id),
    ).fetchone()
    if updated is None:
        raise HTTPException(404, "User not found.")
    record_operation(
        connection,
        user,
        "UPDATE_USER_STATUS",
        "USER",
        user_id,
        {"is_active": payload.is_active},
    )
    connection.commit()
    return updated


@router.get("/operation-logs")
def list_operation_logs(
    _: AdminUser,
    connection: Connection,
    limit: int = Query(default=100, ge=1, le=200),
):
    return list(
        connection.execute(
            """SELECT l.id,l.action,l.resource_type,l.resource_id,l.details,l.created_at,
                u.id AS actor_user_id,u.username AS actor_username,u.display_name AS actor_display_name
            FROM operation_logs l JOIN users u ON u.id=l.actor_user_id
            ORDER BY l.created_at DESC,l.id DESC LIMIT %s""",
            (limit,),
        ).fetchall()
    )


class PreviewEstateInput(BaseModel):
    name_zh: str = Field(min_length=1, max_length=150)
    address_text: str = Field(min_length=1, max_length=300)
    bedrooms: int = Field(ge=0, le=10)
    area: int = Field(gt=0, le=10_000)
    age: int = Field(ge=0, le=150)
    rent_prices: list[int] = Field(default_factory=list, max_length=10)
    sale_prices: list[int] = Field(default_factory=list, max_length=10)
    education_names: list[str] = Field(default_factory=list, max_length=10)
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)
    region_code: str = Field(default="HKI", min_length=2, max_length=20)
    school_net_code: str = Field(default="12", min_length=1, max_length=20)
    admission_year: int = Field(default=2026, ge=2020, le=2100)
    education_stage: Literal["PRIMARY", "SECONDARY"] = "PRIMARY"


class SimulationRequest(BaseModel):
    region_code: str = Field(min_length=2, max_length=20)
    school_net_code: str = Field(min_length=1, max_length=20)
    admission_year: int = Field(default=2026, ge=2020, le=2100)
    education_stage: Literal["PRIMARY", "SECONDARY"] = "PRIMARY"
    education_institution_ids: list[int] = Field(default_factory=list, max_length=8)
    estate_count: int = Field(default=5, ge=1, le=50)
    rentals_per_estate: int = Field(default=2, ge=0, le=10)
    sales_per_estate: int = Field(default=2, ge=0, le=10)
    rent_min: int = Field(default=12000, ge=1000)
    rent_max: int = Field(default=30000, ge=1000)
    sale_min: int = Field(default=4000000, ge=100000)
    sale_max: int = Field(default=12000000, ge=100000)
    seed: int = Field(default=20261122, ge=0, le=2**31 - 1)
    randomize: list[str] = Field(default_factory=list)
    preview_estates: list["PreviewEstateInput"] | None = None

    @model_validator(mode="after")
    def validate_ranges(self) -> "SimulationRequest":
        if self.rent_min > self.rent_max or self.sale_min > self.sale_max:
            raise ValueError("Minimum price cannot exceed maximum price.")
        random_listing_count = {"rentals_per_estate", "sales_per_estate"}
        if self.rentals_per_estate + self.sales_per_estate == 0 and not random_listing_count.intersection(self.randomize):
            raise ValueError("At least one rent or sale listing per estate is required.")
        return self

    def parameters(self) -> dict[str, object]:
        return self.model_dump(exclude={"randomize", "preview_estates"})


def preview_estates_from_request(request: SimulationRequest) -> list[EstateSeed] | None:
    if request.preview_estates is None:
        return None
    estates = [
        EstateSeed(
            name_zh=item.name_zh,
            address_text=item.address_text,
            bedrooms=item.bedrooms,
            area=item.area,
            age=item.age,
            rent_prices=tuple(item.rent_prices),
            sale_prices=tuple(item.sale_prices),
            education_names=tuple(item.education_names),
            latitude=item.latitude,
            longitude=item.longitude,
            region_code=item.region_code,
            school_net_code=item.school_net_code,
            admission_year=item.admission_year,
            education_stage=item.education_stage,
        )
        for item in request.preview_estates
    ]
    if not estates:
        raise HTTPException(422, "At least one preview estate is required.")
    if not any(estate.rent_prices or estate.sale_prices for estate in estates):
        raise HTTPException(422, "At least one rent or sale listing is required.")
    return estates


RANDOMIZABLE_FIELDS = {
    "region_code", "school_net_code", "admission_year", "estate_count",
    "rentals_per_estate", "sales_per_estate", "rent_min", "rent_max", "sale_min", "sale_max",
}


def resolve_generation_parameters(connection: Connection, request: SimulationRequest) -> dict[str, object]:
    unknown = set(request.randomize) - RANDOMIZABLE_FIELDS
    if unknown:
        raise HTTPException(422, f"Unknown random fields: {', '.join(sorted(unknown))}.")
    parameters = request.parameters()
    rng = random.Random(request.seed)
    if request.education_institution_ids:
        institution_rows = connection.execute(
            """SELECT id,name_zh FROM education_institutions
            WHERE id = ANY(%s) AND education_stage='TERTIARY' ORDER BY id""",
            (request.education_institution_ids,),
        ).fetchall()
        if len(institution_rows) != len(set(request.education_institution_ids)):
            raise HTTPException(422, "One or more tertiary institutions are unavailable.")
        parameters["_institution_names"] = [row["name_zh"] for row in institution_rows]
    else:
        parameters["_institution_names"] = []
    if "region_code" in request.randomize or parameters["region_code"] == "RANDOM":
        rows = connection.execute("SELECT code FROM regions WHERE is_active=true ORDER BY code").fetchall()
        if not rows:
            raise HTTPException(422, "No active regions are available.")
        parameters["_region_codes"] = [row["code"] for row in rows]
        parameters["region_code"] = "RANDOM"
    else:
        parameters["_region_codes"] = [parameters["region_code"]]
    if "admission_year" in request.randomize:
        rows = connection.execute("""SELECT DISTINCT snv.admission_year
            FROM school_net_versions snv JOIN school_nets sn ON sn.id=snv.school_net_id
            WHERE sn.education_stage=%s ORDER BY snv.admission_year""", (request.education_stage,)).fetchall()
        if not rows:
            raise HTTPException(422, "No admission years are available for this education stage.")
        parameters["admission_year"] = rng.choice(rows)["admission_year"]
    if "school_net_code" in request.randomize or parameters["school_net_code"] == "RANDOM":
        rows = connection.execute(
            """SELECT sn.net_code FROM school_nets sn JOIN school_net_versions snv ON snv.school_net_id=sn.id
            WHERE snv.admission_year=%s AND sn.education_stage=%s ORDER BY sn.net_code""",
            (parameters["admission_year"], request.education_stage),
        ).fetchall()
        if not rows:
            raise HTTPException(422, "No school nets are available for this admission year and education stage.")
        parameters["_school_nets"] = [
            {"net_code": row["net_code"], "admission_year": parameters["admission_year"], "education_stage": request.education_stage}
            for row in rows
        ]
        parameters["school_net_code"] = "RANDOM"
    else:
        parameters["_school_nets"] = [{
            "net_code": parameters["school_net_code"],
            "admission_year": parameters["admission_year"],
            "education_stage": request.education_stage,
        }]
    for field, lower, upper in (("estate_count", 3, 8), ("rentals_per_estate", 1, 3), ("sales_per_estate", 1, 3)):
        if field in request.randomize:
            parameters[field] = rng.randint(lower, upper)
    if "rent_min" in request.randomize:
        parameters["rent_min"] = rng.choice((10000, 12000, 15000, 18000, 22000))
    if "rent_max" in request.randomize:
        parameters["rent_max"] = int(parameters["rent_min"]) + rng.choice((12000, 18000, 24000))
    if "sale_min" in request.randomize:
        parameters["sale_min"] = rng.choice((3500000, 4500000, 5500000, 7000000))
    if "sale_max" in request.randomize:
        parameters["sale_max"] = int(parameters["sale_min"]) + rng.choice((5000000, 8000000, 12000000))
    return parameters


def resolve_scope(connection: Connection, request: SimulationRequest) -> dict[str, int]:
    return resolve_catalog_scope(
        connection, request.region_code, request.school_net_code, request.admission_year, request.education_stage
    )


def resolve_representative_scope(connection: Connection, parameters: dict[str, object]) -> dict[str, int]:
    regions = parameters.get("_region_codes", [parameters["region_code"]])
    nets = parameters.get("_school_nets", [{
        "net_code": parameters["school_net_code"],
        "admission_year": parameters["admission_year"],
        "education_stage": parameters.get("education_stage", "PRIMARY"),
    }])
    net = nets[0]
    return resolve_catalog_scope(
        connection,
        str(regions[0]),
        str(net["net_code"]),
        int(net["admission_year"]),
        str(net.get("education_stage", parameters.get("education_stage", "PRIMARY"))),
    )


@router.post("/simulation/preview")
def preview_simulation(
    request: SimulationRequest, user: AdminUser, connection: Connection
) -> dict[str, object]:
    parameters = resolve_generation_parameters(connection, request)
    resolve_representative_scope(connection, parameters)
    preview = preview_payload(parameters, randomize=set(request.randomize))
    record_operation(
        connection,
        user,
        "PREVIEW_SIMULATION",
        "SIMULATION",
        None,
        {"estate_count": preview["estate_count"], "listing_count": preview["listing_count"]},
    )
    connection.commit()
    return {**preview, "parameters": parameters}


@router.post("/simulation/confirm")
def confirm_simulation(
    request: SimulationRequest, user: AdminUser, connection: Connection
) -> dict[str, object]:
    parameters = resolve_generation_parameters(connection, request)
    estates = preview_estates_from_request(request) or build_preview(parameters, set(request.randomize))
    estate_scopes = [
        resolve_catalog_scope(
            connection,
            estate.region_code,
            estate.school_net_code,
            estate.admission_year,
            estate.education_stage,
        )
        for estate in estates
    ]
    scope = estate_scopes[0]
    unique_scopes = {(item["region_id"], item["version_id"]) for item in estate_scopes}
    replacement_scope = "MIXED_REGION_AND_SCHOOL_NET" if len(unique_scopes) > 1 else "REGION_AND_SCHOOL_NET"
    try:
        job = connection.execute(
            """INSERT INTO simulation_jobs (
                requested_by_user_id, region_id, school_net_version_id, parameters,
                random_seed, replacement_scope, status
            ) VALUES (%s, %s, %s, %s::jsonb, %s, %s, 'RUNNING')
            RETURNING id""",
            (
                int(user["id"]),
                scope["region_id"],
                scope["version_id"],
                json.dumps(parameters),
                request.seed,
                replacement_scope,
            ),
        ).fetchone()
        for region_id, version_id in unique_scopes:
            replacement_ids = """SELECT e.id FROM estates e
                WHERE e.is_simulated = true AND e.region_id = %s
                  AND EXISTS (SELECT 1 FROM estate_school_net_mappings m
                    WHERE m.estate_id=e.id AND m.school_net_version_id=%s)"""
            deletable_replacement_ids = f"""SELECT e.id FROM estates e
                WHERE e.id IN ({replacement_ids})
                  AND NOT EXISTS (SELECT 1 FROM favorites f WHERE f.estate_id=e.id)"""
            connection.execute(
                f"""UPDATE estates SET is_active=false
                WHERE id IN ({replacement_ids})
                  AND EXISTS (SELECT 1 FROM favorites f WHERE f.estate_id=estates.id)""",
                (region_id, version_id),
            )
            connection.execute(f"DELETE FROM credibility_feedbacks WHERE estate_id IN ({deletable_replacement_ids})", (region_id, version_id))
            connection.execute(f"DELETE FROM credibility_revisions WHERE estate_id IN ({deletable_replacement_ids})", (region_id, version_id))
            connection.execute(f"DELETE FROM estates WHERE id IN ({deletable_replacement_ids})", (region_id, version_id))
        listing_count = 0
        for estate, estate_scope in zip(estates, estate_scopes, strict=True):
            district = connection.execute(
                "SELECT id FROM districts WHERE region_id = %s ORDER BY sort_order LIMIT 1",
                (estate_scope["region_id"],),
            ).fetchone()
            estate_row = connection.execute(
                """INSERT INTO estates (
                    region_id, district_id, name_zh, address_text, latitude, longitude, coordinate_source_name,
                    source_name, is_simulated
                ) VALUES (%s, %s, %s, %s, %s, %s, 'SIMULATION_GENERATOR', 'SIMULATION_JOB', true)
                RETURNING id, coordinate_version""",
                (estate_scope["region_id"], district["id"] if district else None, estate.name_zh, estate.address_text, estate.latitude, estate.longitude),
            ).fetchone()
            estate_id = int(estate_row["id"])
            refresh_estate_mtr_distances(connection, estate_id, estate.latitude, estate.longitude, int(estate_row["coordinate_version"]))
            connection.execute(
                """INSERT INTO estate_school_net_mappings (
                    estate_id, school_net_version_id, mapping_status,
                    verification_reason, created_by_user_id
                ) VALUES (%s, %s, 'VERIFIED', 'Generated for local Demo.', %s)""",
                (estate_id, estate_scope["version_id"], int(user["id"])),
            )
            attach_related_secondary_nets(connection, estate_id, estate.region_code, estate.admission_year, int(user["id"]))
            for listing_type, prices in (
                ("RENT", estate.rent_prices),
                ("SALE", estate.sale_prices),
            ):
                for price in prices:
                    connection.execute(
                        """INSERT INTO property_listings (
                            estate_id, listing_type, price_hkd, saleable_area_sqft,
                            bedrooms, building_age, is_simulated
                        ) VALUES (%s, %s, %s, %s, %s, %s, true)""",
                        (estate_id, listing_type, price, estate.area, estate.bedrooms, estate.age),
                    )
                    listing_count += 1
            for name in estate.education_names:
                institution = connection.execute(
                    "SELECT id FROM education_institutions WHERE name_zh=%s", (name,)
                ).fetchone()
                if institution is not None:
                    connection.execute(
                        "INSERT INTO estate_education_institutions(estate_id,institution_id) VALUES(%s,%s) ON CONFLICT DO NOTHING",
                        (estate_id, institution["id"]),
                    )
        connection.execute(
            """UPDATE simulation_jobs SET status = 'SUCCEEDED', estate_count = %s,
            listing_count = %s, completed_at = now() WHERE id = %s""",
            (len(estates), listing_count, job["id"]),
        )
        record_operation(
            connection,
            user,
            "PUBLISH_SIMULATION",
            "SIMULATION_JOB",
            int(job["id"]),
            {"estate_count": len(estates), "listing_count": listing_count, "replacement_scope": replacement_scope},
        )
        connection.commit()
    except Exception:
        connection.rollback()
        raise
    return {"job_id": int(job["id"]), "status": "SUCCEEDED", **preview_payload(parameters, estates)}
