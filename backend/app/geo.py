# ruff: noqa: E501
from math import asin, cos, radians, sin, sqrt

EARTH_RADIUS_M = 6_371_000


def haversine_m(latitude_a: float, longitude_a: float, latitude_b: float, longitude_b: float) -> int:
    """Return the great-circle distance in metres, rounded to the nearest metre."""
    latitude_delta = radians(latitude_b - latitude_a)
    longitude_delta = radians(longitude_b - longitude_a)
    value = sin(latitude_delta / 2) ** 2 + cos(radians(latitude_a)) * cos(radians(latitude_b)) * sin(longitude_delta / 2) ** 2
    return round(2 * EARTH_RADIUS_M * asin(sqrt(value)))


def refresh_estate_mtr_distances(connection, estate_id: int, latitude: float, longitude: float, coordinate_version: int) -> None:
    stations = connection.execute("SELECT id,latitude,longitude,coordinate_version FROM mtr_stations WHERE is_active=true").fetchall()
    for station in stations:
        connection.execute(
            """INSERT INTO estate_mtr_distances(estate_id,station_id,distance_m,method,estate_coordinate_version,station_coordinate_version)
            VALUES(%s,%s,%s,'HAVERSINE_STRAIGHT_LINE',%s,%s)
            ON CONFLICT(estate_id,station_id) DO UPDATE SET distance_m=EXCLUDED.distance_m,estate_coordinate_version=EXCLUDED.estate_coordinate_version,station_coordinate_version=EXCLUDED.station_coordinate_version,calculated_at=now()""",
            (estate_id, station["id"], haversine_m(latitude, longitude, float(station["latitude"]), float(station["longitude"])), coordinate_version, station["coordinate_version"]),
        )
