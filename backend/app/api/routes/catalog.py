# ruff: noqa: E501
from fastapi import APIRouter, HTTPException, Query

from app.api.dependencies import Connection
from app.localization import address_en, estate_name_en, line_name_en

router = APIRouter(tags=["catalog"])


@router.get("/candidates")
def candidates(
    connection: Connection,
    region_code: str,
    school_net_code: str,
    admission_year: int = Query(2026, ge=2020, le=2100),
    education_stage: str = Query("PRIMARY", pattern="^(PRIMARY|SECONDARY)$"),
    listing_type: str = Query("RENT", pattern="^(RENT|SALE)$"),
    max_budget: int = Query(..., gt=0),
    bedrooms: int | None = Query(None, ge=0, le=10),
    min_area: int | None = Query(None, gt=0),
    max_age: int | None = Query(None, ge=0),
    max_mtr_distance_m: int | None = Query(None, gt=0, le=100_000),
) -> list[dict[str, object]]:
    rows = list(
        connection.execute(
            """SELECT e.id, e.name_zh, e.name_en, r.code AS region_code, r.name_zh AS region_name, r.name_en AS region_name_en, cr.level AS credibility_level, cr.reason AS credibility_reason,
                (SELECT MIN(d.distance_m) FROM estate_mtr_distances d WHERE d.estate_id=e.id) AS nearest_mtr_distance_m,
                MIN(pl.price_hkd) AS lowest_matching_price, COUNT(pl.id) AS matching_listing_count
            FROM estates e JOIN regions r ON r.id = e.region_id
            JOIN property_listings pl ON pl.estate_id = e.id
            JOIN estate_school_net_mappings m ON m.estate_id = e.id AND m.mapping_status = 'VERIFIED'
            JOIN school_net_versions snv ON snv.id = m.school_net_version_id
            JOIN school_nets sn ON sn.id = snv.school_net_id
            LEFT JOIN credibility_revisions cr ON cr.estate_id=e.id AND cr.is_current=true
            WHERE e.is_active = true AND pl.status = 'ACTIVE' AND pl.listing_type = %s
              AND pl.price_hkd <= %s AND r.code = %s AND sn.net_code = %s AND snv.admission_year = %s AND sn.education_stage = %s
              AND (%s::smallint IS NULL OR pl.bedrooms = %s)
              AND (%s::integer IS NULL OR pl.saleable_area_sqft >= %s)
              AND (%s::integer IS NULL OR pl.building_age <= %s)
              AND (%s::integer IS NULL OR EXISTS (SELECT 1 FROM estate_mtr_distances d WHERE d.estate_id=e.id AND d.distance_m <= %s))
            GROUP BY e.id, r.code, r.name_zh, r.name_en, cr.level, cr.reason ORDER BY CASE cr.level WHEN 'HIGH' THEN 1 WHEN 'MEDIUM' THEN 2 WHEN 'LOW' THEN 3 ELSE 4 END, MIN(pl.price_hkd), e.name_zh""",
            (listing_type, max_budget, region_code.upper(), school_net_code, admission_year, education_stage, bedrooms, bedrooms, min_area, min_area, max_age, max_age, max_mtr_distance_m, max_mtr_distance_m),
        ).fetchall()
    )
    for row in rows:
        row["name_en"] = row["name_en"] or estate_name_en(row["name_zh"])
        row["region_name_en"] = row["region_name_en"] or row["region_name"]
    return rows


@router.get("/mtr-stations")
def mtr_stations(connection: Connection) -> list[dict[str, object]]:
    rows = list(connection.execute(
        """SELECT code,name_zh,name_en,line_name,latitude,longitude
        FROM mtr_stations WHERE is_active=true ORDER BY code"""
    ).fetchall())
    for row in rows:
        row["line_name_en"] = line_name_en(row["line_name"])
    return rows


@router.get("/institution-candidates")
def institution_candidates(
    connection: Connection,
    region_code: str,
    institution_id: int,
    listing_type: str = Query("RENT", pattern="^(RENT|SALE)$"),
    max_budget: int = Query(..., gt=0),
    max_distance_m: int = Query(10_000, gt=0, le=100_000),
) -> list[dict[str, object]]:
    """Match estates to a tertiary institution by straight-line distance.

    Tertiary institutions do not participate in school-net mappings. The
    relationship is calculated at query time from the two coordinate pairs.
    """
    rows = list(connection.execute(
        """SELECT e.id,e.name_zh,e.name_en,r.code AS region_code,r.name_zh AS region_name,
            r.name_en AS region_name_en,ei.id AS institution_id,ei.name_zh AS institution_name_zh,
            ei.name_en AS institution_name_en,
            ROUND((6371000 * acos(LEAST(1, GREATEST(-1,
                cos(radians(e.latitude)) * cos(radians(ei.latitude)) *
                cos(radians(ei.longitude - e.longitude)) +
                sin(radians(e.latitude)) * sin(radians(ei.latitude))
            ))))::numeric)::integer AS institution_distance_m,
            cr.level AS credibility_level,cr.reason AS credibility_reason,
            (SELECT MIN(d.distance_m) FROM estate_mtr_distances d WHERE d.estate_id=e.id) AS nearest_mtr_distance_m,
            MIN(pl.price_hkd) AS lowest_matching_price,COUNT(pl.id) AS matching_listing_count
        FROM estates e JOIN regions r ON r.id=e.region_id
        JOIN property_listings pl ON pl.estate_id=e.id
        CROSS JOIN education_institutions ei
        LEFT JOIN credibility_revisions cr ON cr.estate_id=e.id AND cr.is_current=true
        WHERE e.is_active=true AND e.latitude IS NOT NULL AND e.longitude IS NOT NULL
          AND pl.status='ACTIVE' AND pl.listing_type=%s AND pl.price_hkd <= %s
          AND r.code=%s AND ei.id=%s AND ei.education_stage='TERTIARY'
          AND ei.latitude IS NOT NULL AND ei.longitude IS NOT NULL
          AND (6371000 * acos(LEAST(1, GREATEST(-1,
                cos(radians(e.latitude)) * cos(radians(ei.latitude)) *
                cos(radians(ei.longitude - e.longitude)) +
                sin(radians(e.latitude)) * sin(radians(ei.latitude))
          )))) <= %s
        GROUP BY e.id,r.code,r.name_zh,r.name_en,ei.id,ei.name_zh,ei.name_en,
                 ei.latitude,ei.longitude,cr.level,cr.reason
        ORDER BY institution_distance_m,CASE cr.level WHEN 'HIGH' THEN 1 WHEN 'MEDIUM' THEN 2 WHEN 'LOW' THEN 3 ELSE 4 END,
                 MIN(pl.price_hkd),e.name_zh""",
        (listing_type, max_budget, region_code.upper(), institution_id, max_distance_m),
    ).fetchall())
    for row in rows:
        row["name_en"] = row["name_en"] or estate_name_en(row["name_zh"])
        row["region_name_en"] = row["region_name_en"] or row["region_name"]
    return rows


@router.get("/estates/{estate_id}")
def estate_detail(estate_id: int, connection: Connection) -> dict[str, object]:
    estate = connection.execute(
        """SELECT e.id, e.name_zh, e.name_en, e.address_text, e.latitude, e.longitude, e.is_simulated,
            r.code AS region_code, r.name_zh AS region_name, r.name_en AS region_name_en,
            cr.level AS credibility_level, cr.reason AS credibility_reason
        FROM estates e JOIN regions r ON r.id = e.region_id
        LEFT JOIN credibility_revisions cr ON cr.estate_id = e.id AND cr.is_current = true
        WHERE e.id = %s AND e.is_active = true""",
        (estate_id,),
    ).fetchone()
    if estate is None:
        raise HTTPException(status_code=404, detail="Estate not found.")
    listings = list(connection.execute("""SELECT listing_type, price_hkd, saleable_area_sqft, bedrooms, building_age
        FROM property_listings WHERE estate_id = %s AND status = 'ACTIVE' ORDER BY price_hkd""", (estate_id,)).fetchall())
    payload = {**estate, "listings": listings}
    payload["school_nets"] = list(connection.execute(
        """SELECT sn.net_code,sn.name_zh,sn.name_en,sn.education_stage,snv.admission_year
        FROM estate_school_net_mappings m
        JOIN school_net_versions snv ON snv.id=m.school_net_version_id
        JOIN school_nets sn ON sn.id=snv.school_net_id
        WHERE m.estate_id=%s AND m.mapping_status='VERIFIED'
        ORDER BY sn.education_stage,snv.admission_year,sn.net_code""",
        (estate_id,),
    ).fetchall())
    payload["name_en"] = payload["name_en"] or estate_name_en(payload["name_zh"])
    payload["region_name_en"] = payload["region_name_en"] or payload["region_name"]
    payload["address_text_en"] = address_en(payload["address_text"])
    return payload


@router.get("/estates/{estate_id}/mtr-distances")
def estate_mtr_distances(estate_id: int, connection: Connection) -> dict[str, object]:
    estate = connection.execute(
        "SELECT id,latitude,longitude FROM estates WHERE id=%s AND is_active=true", (estate_id,)
    ).fetchone()
    if estate is None:
        raise HTTPException(status_code=404, detail="Estate not found.")
    if estate["latitude"] is None or estate["longitude"] is None:
        return {"estate_id": estate_id, "status": "UNAVAILABLE", "distances": []}
    distances = list(
        connection.execute(
            """SELECT s.code,s.name_zh,s.name_en,s.line_name,s.latitude,s.longitude,d.distance_m,d.method,d.calculated_at
            FROM estate_mtr_distances d JOIN mtr_stations s ON s.id=d.station_id
            WHERE d.estate_id=%s ORDER BY d.distance_m,s.code""",
            (estate_id,),
        ).fetchall()
    )
    for row in distances:
        row["line_name_en"] = line_name_en(row["line_name"])
    return {"estate_id": estate_id, "status": "AVAILABLE", "distances": distances}
