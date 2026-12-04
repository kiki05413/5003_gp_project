from fastapi import APIRouter, Query

from app.api.dependencies import Connection

router = APIRouter(tags=["reference data"])


@router.get("/regions")
def list_regions(connection: Connection) -> list[dict[str, object]]:
    return list(
        connection.execute(
            """
            SELECT code, name_zh, name_en, source_name, source_url
            FROM regions WHERE is_active = true ORDER BY sort_order, code
            """
        ).fetchall()
    )


@router.get("/admission-years")
def list_admission_years(connection: Connection) -> list[dict[str, object]]:
    """Return years present in the sourced school-net catalogue.

    Keeping this as a reference endpoint prevents the UI from hard-coding a
    year that has not yet been published by the Education Bureau.
    """
    return list(
        connection.execute(
            """
            SELECT admission_year,
                   ARRAY_AGG(DISTINCT sn.education_stage
                             ORDER BY sn.education_stage) AS education_stages
            FROM school_net_versions snv
            JOIN school_nets sn ON sn.id = snv.school_net_id
            GROUP BY admission_year
            ORDER BY admission_year DESC
            """
        ).fetchall()
    )


@router.get("/school-nets")
def list_school_nets(
    connection: Connection,
    admission_year: int = Query(2026, ge=2020, le=2100),
    education_stage: str = Query("PRIMARY", pattern="^(PRIMARY|SECONDARY)$"),
) -> list[dict[str, object]]:
    return list(
        connection.execute(
            """
            SELECT sn.net_code, sn.name_zh, COALESCE(sn.name_en,
                   CASE WHEN sn.education_stage = 'SECONDARY'
                        THEN CONCAT('Secondary school net ', sn.net_code)
                        ELSE CONCAT('Primary school net ', sn.net_code) END) AS name_en,
                   sn.education_stage,
                   snv.admission_year, snv.coverage_summary,
                   snv.source_name, snv.source_url
            FROM school_nets sn
            JOIN school_net_versions snv ON snv.school_net_id = sn.id
            WHERE snv.admission_year = %s AND sn.education_stage = %s
            ORDER BY sn.net_code
            """,
            (admission_year, education_stage),
        ).fetchall()
    )


@router.get("/education-institutions")
def list_education_institutions(
    connection: Connection,
    education_stage: str | None = Query(None, pattern="^(PRIMARY|SECONDARY|TERTIARY)$"),
    academic_year: int | None = Query(None, ge=2020, le=2100),
) -> list[dict[str, object]]:
    return list(
        connection.execute(
            """
            SELECT id, name_zh, name_en, education_stage, is_simulated,
                   source_name, source_url, academic_year, latitude, longitude
            FROM education_institutions
            WHERE (%s::text IS NULL OR education_stage = %s::text)
              AND (%s::integer IS NULL OR academic_year = %s::integer OR academic_year IS NULL)
              AND (%s::text IS DISTINCT FROM 'TERTIARY'
                   OR (is_simulated = false AND latitude IS NOT NULL AND longitude IS NOT NULL))
            ORDER BY education_stage, name_zh
            """,
            (education_stage, education_stage, academic_year, academic_year, education_stage),
        ).fetchall()
    )
