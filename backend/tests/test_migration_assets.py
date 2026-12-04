from pathlib import Path

from scripts.migrate import MIGRATIONS_DIR, SEEDS_DIR, sql_files


def test_migrations_are_discoverable_and_include_the_d_c2_business_schema() -> None:
    migrations = sql_files(MIGRATIONS_DIR)

    assert [migration.name for migration in migrations] == [
        "001_bootstrap.sql",
        "002_identity_and_catalog.sql",
        "003_simulation_jobs.sql",
        "004_parent_collections_feedback.sql",
        "005_credibility_review.sql",
        "006_estate_education_institutions.sql",
        "007_demo_geography.sql",
        "008_mtr_line_names.sql",
        "009_complete_mtr_station_catalog.sql",
        "010_complete_mtr_interchange_stations.sql",
        "011_refresh_estate_mtr_distances.sql",
        "012_publish_approved_feedbacks.sql",
        "013_official_admission_year_data.sql",
        "014_mixed_simulation_scope.sql",
        "015_tertiary_institution_coordinates.sql",
        "016_backfill_secondary_estate_mappings.sql",
        "017_align_racecourse_station.sql",
        "018_operation_logs.sql",
    ]
    assert "schema_migrations" in migrations[0].read_text(encoding="utf-8")
    assert "CREATE TABLE users" in migrations[1].read_text(encoding="utf-8")
    official_migration = next(
        migration for migration in migrations
        if migration.name == "013_official_admission_year_data.sql"
    )
    official = official_migration.read_text(encoding="utf-8")
    assert "POA_SchoolNet_TC.csv" in official
    assert "SSPA_SchServingNet_sc.csv" in official
    assert "DATE '2026-07-30'" in official
    assert "DATE '2026-08-11'" in official
    operation_log_migration = next(
        migration for migration in migrations if migration.name == "018_operation_logs.sql"
    )
    assert "CREATE TABLE operation_logs" in operation_log_migration.read_text(encoding="utf-8")


def test_seeds_are_discoverable_and_idempotent() -> None:
    seeds = sql_files(SEEDS_DIR)

    assert [seed.name for seed in seeds] == [
        "001_system_metadata.sql",
        "002_reference_catalog.sql",
        "003_education_institutions.sql",
        "004_mtr_stations.sql",
    ]
    assert all("ON CONFLICT" in seed.read_text(encoding="utf-8") for seed in seeds)


def test_migration_and_seed_directories_are_inside_backend() -> None:
    backend_root = Path(__file__).resolve().parents[1]

    assert MIGRATIONS_DIR.parent == backend_root
    assert SEEDS_DIR.parent == backend_root
