INSERT INTO estate_mtr_distances(
    estate_id, station_id, distance_m, method,
    estate_coordinate_version, station_coordinate_version
)
SELECT
    e.id,
    s.id,
    round(2 * 6371000 * asin(sqrt(
        power(sin(radians((s.latitude - e.latitude) / 2)), 2)
        + cos(radians(e.latitude)) * cos(radians(s.latitude))
        * power(sin(radians((s.longitude - e.longitude) / 2)), 2)
    )))::integer,
    'HAVERSINE_STRAIGHT_LINE',
    e.coordinate_version,
    s.coordinate_version
FROM estates e
CROSS JOIN mtr_stations s
WHERE e.latitude IS NOT NULL
  AND e.longitude IS NOT NULL
  AND s.is_active = true
ON CONFLICT (estate_id, station_id) DO UPDATE SET
    distance_m = EXCLUDED.distance_m,
    method = EXCLUDED.method,
    estate_coordinate_version = EXCLUDED.estate_coordinate_version,
    station_coordinate_version = EXCLUDED.station_coordinate_version,
    calculated_at = now();
