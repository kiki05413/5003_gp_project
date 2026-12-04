-- Align Racecourse with the East Rail branch geometry used by the map overlay.
-- The station remains on East Rail; this only corrects the Demo coordinate so
-- its marker sits on the branch instead of floating several hundred metres away.
UPDATE mtr_stations
SET latitude = 22.404530,
    longitude = 114.206120,
    coordinate_version = coordinate_version + 1
WHERE code = 'RAC';

UPDATE estate_mtr_distances d
SET distance_m = round(2 * 6371000 * asin(sqrt(
        power(sin(radians((s.latitude - e.latitude) / 2)), 2)
        + cos(radians(e.latitude)) * cos(radians(s.latitude))
        * power(sin(radians((s.longitude - e.longitude) / 2)), 2)
    )))::integer,
    station_coordinate_version = s.coordinate_version,
    calculated_at = now()
FROM estates e, mtr_stations s
WHERE d.estate_id = e.id
  AND s.id = d.station_id
  AND s.code = 'RAC'
  AND e.latitude IS NOT NULL
  AND e.longitude IS NOT NULL;
