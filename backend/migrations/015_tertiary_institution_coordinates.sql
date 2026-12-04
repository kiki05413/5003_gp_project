-- Coordinates for the fixed tertiary institutions used by distance-based search.
-- An estate is deliberately not mapped to a tertiary institution: the query
-- computes a straight-line distance from the current estate coordinates.
ALTER TABLE education_institutions
    ADD COLUMN IF NOT EXISTS latitude NUMERIC(9, 6),
    ADD COLUMN IF NOT EXISTS longitude NUMERIC(9, 6),
    ADD CONSTRAINT education_institutions_latitude_range
        CHECK (latitude IS NULL OR latitude BETWEEN -90 AND 90),
    ADD CONSTRAINT education_institutions_longitude_range
        CHECK (longitude IS NULL OR longitude BETWEEN -180 AND 180);

UPDATE education_institutions SET latitude = 22.2847, longitude = 114.1370
WHERE name_zh = '香港大學';
UPDATE education_institutions SET latitude = 22.4196, longitude = 114.2067
WHERE name_zh = '香港中文大學';
UPDATE education_institutions SET latitude = 22.3364, longitude = 114.2656
WHERE name_zh = '香港科技大學';
UPDATE education_institutions SET latitude = 22.3049, longitude = 114.1793
WHERE name_zh = '香港理工大學';
UPDATE education_institutions SET latitude = 22.3378, longitude = 114.1731
WHERE name_zh = '香港城市大學';
UPDATE education_institutions SET latitude = 22.3378, longitude = 114.1810
WHERE name_zh = '香港浸會大學';
UPDATE education_institutions SET latitude = 22.4130, longitude = 113.9080
WHERE name_zh = '嶺南大學';
UPDATE education_institutions SET latitude = 22.4139, longitude = 114.2108
WHERE name_zh = '香港教育大學';
