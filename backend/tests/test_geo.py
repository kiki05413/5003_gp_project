from app.geo import haversine_m


def test_haversine_returns_zero_for_identical_coordinates() -> None:
    assert haversine_m(22.2819, 114.1583, 22.2819, 114.1583) == 0


def test_haversine_returns_a_plausible_hong_kong_station_distance() -> None:
    # Central to Admiralty is roughly 750 metres as a straight-line distance.
    assert 500 <= haversine_m(22.2819, 114.1583, 22.2799, 114.1652) <= 900
