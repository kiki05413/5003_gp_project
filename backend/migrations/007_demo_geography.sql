ALTER TABLE estates
    ADD COLUMN coordinate_source_name TEXT,
    ADD COLUMN coordinate_source_url TEXT,
    ADD COLUMN coordinate_version INTEGER NOT NULL DEFAULT 1,
    ADD CONSTRAINT estates_latitude_range CHECK (latitude IS NULL OR latitude BETWEEN -90 AND 90),
    ADD CONSTRAINT estates_longitude_range CHECK (longitude IS NULL OR longitude BETWEEN -180 AND 180);

CREATE TABLE mtr_stations (
    id BIGSERIAL PRIMARY KEY,
    code VARCHAR(30) NOT NULL UNIQUE,
    name_zh VARCHAR(100) NOT NULL,
    name_en VARCHAR(100) NOT NULL,
    latitude NUMERIC(9,6) NOT NULL CHECK (latitude BETWEEN -90 AND 90),
    longitude NUMERIC(9,6) NOT NULL CHECK (longitude BETWEEN -180 AND 180),
    coordinate_version INTEGER NOT NULL DEFAULT 1,
    source_name TEXT NOT NULL,
    source_url TEXT,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE estate_mtr_distances (
    estate_id BIGINT NOT NULL REFERENCES estates(id) ON DELETE CASCADE,
    station_id BIGINT NOT NULL REFERENCES mtr_stations(id),
    distance_m INTEGER NOT NULL CHECK (distance_m >= 0),
    method VARCHAR(40) NOT NULL CHECK (method = 'HAVERSINE_STRAIGHT_LINE'),
    estate_coordinate_version INTEGER NOT NULL,
    station_coordinate_version INTEGER NOT NULL,
    calculated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (estate_id, station_id)
);

CREATE INDEX estate_mtr_distances_nearest_idx ON estate_mtr_distances(estate_id, distance_m);
