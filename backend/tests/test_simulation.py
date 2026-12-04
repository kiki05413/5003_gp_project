from app.simulation import preview_payload


def test_simulation_preview_is_deterministic_and_has_no_database_dependency() -> None:
    parameters = {
        "region_code": "HKI",
        "school_net_code": "12",
        "admission_year": 2026,
        "estate_count": 2,
        "rentals_per_estate": 1,
        "sales_per_estate": 1,
        "rent_min": 12000,
        "rent_max": 30000,
        "sale_min": 4000000,
        "sale_max": 12000000,
        "seed": 99,
    }
    preview = preview_payload(parameters)
    assert preview == preview_payload(parameters)
    assert preview["listing_count"] == 4
    assert all(str(sample["address_text"]).startswith("香港岛") for sample in preview["samples"])


def test_simulation_preview_contains_every_generated_estate() -> None:
    parameters = {
        "region_code": "NT",
        "school_net_code": "91",
        "admission_year": 2027,
        "estate_count": 7,
        "rentals_per_estate": 1,
        "sales_per_estate": 0,
        "rent_min": 12000,
        "rent_max": 30000,
        "sale_min": 4000000,
        "sale_max": 12000000,
        "seed": 100,
    }
    preview = preview_payload(parameters)
    assert preview["estate_count"] == 7
    assert len(preview["samples"]) == 7


def test_random_listing_counts_vary_by_estate_when_requested() -> None:
    parameters = {
        "region_code": "HKI",
        "school_net_code": "12",
        "admission_year": 2027,
        "estate_count": 8,
        "rentals_per_estate": 2,
        "sales_per_estate": 2,
        "rent_min": 12000,
        "rent_max": 30000,
        "sale_min": 4000000,
        "sale_max": 12000000,
        "seed": 20261123,
    }
    preview = preview_payload(parameters, randomize={"rentals_per_estate", "sales_per_estate"})
    counts = {(len(item["rent_prices"]), len(item["sale_prices"])) for item in preview["samples"]}
    assert len(counts) > 1


def test_random_catalog_values_are_selected_per_estate() -> None:
    parameters = {
        "region_code": "RANDOM",
        "_region_codes": ["HKI", "KLN", "NT"],
        "school_net_code": "RANDOM",
        "_school_nets": [
            {"net_code": "12", "admission_year": 2027, "education_stage": "PRIMARY"},
            {"net_code": "34", "admission_year": 2027, "education_stage": "PRIMARY"},
        ],
        "admission_year": 2027,
        "education_stage": "PRIMARY",
        "estate_count": 12,
        "rentals_per_estate": 1,
        "sales_per_estate": 1,
        "rent_min": 12000,
        "rent_max": 30000,
        "sale_min": 4000000,
        "sale_max": 12000000,
        "seed": 20261123,
    }
    preview = preview_payload(parameters)
    regions = {item["region_code"] for item in preview["samples"]}
    nets = {item["school_net_code"] for item in preview["samples"]}
    assert len(regions) > 1
    assert len(nets) > 1
