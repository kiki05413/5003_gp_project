CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    display_name VARCHAR(100) NOT NULL,
    password_hash TEXT NOT NULL,
    role VARCHAR(10) NOT NULL CHECK (role IN ('PARENT', 'ADMIN')),
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE regions (
    id BIGSERIAL PRIMARY KEY,
    code VARCHAR(20) NOT NULL UNIQUE,
    name_zh VARCHAR(100) NOT NULL,
    name_en VARCHAR(100) NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    source_name TEXT NOT NULL,
    source_url TEXT,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE districts (
    id BIGSERIAL PRIMARY KEY,
    region_id BIGINT NOT NULL REFERENCES regions(id),
    code VARCHAR(30) NOT NULL UNIQUE,
    name_zh VARCHAR(100) NOT NULL,
    name_en VARCHAR(100) NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    source_name TEXT NOT NULL,
    source_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE school_nets (
    id BIGSERIAL PRIMARY KEY,
    net_code VARCHAR(20) NOT NULL UNIQUE,
    education_stage VARCHAR(20) NOT NULL DEFAULT 'PRIMARY' CHECK (education_stage IN ('PRIMARY')),
    name_zh VARCHAR(100) NOT NULL,
    source_name TEXT NOT NULL,
    source_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE school_net_versions (
    id BIGSERIAL PRIMARY KEY,
    school_net_id BIGINT NOT NULL REFERENCES school_nets(id),
    admission_year INTEGER NOT NULL CHECK (admission_year BETWEEN 2020 AND 2100),
    coverage_summary TEXT NOT NULL,
    source_name TEXT NOT NULL,
    source_url TEXT,
    published_at DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (school_net_id, admission_year)
);

CREATE TABLE estates (
    id BIGSERIAL PRIMARY KEY,
    region_id BIGINT NOT NULL REFERENCES regions(id),
    district_id BIGINT REFERENCES districts(id),
    name_zh VARCHAR(150) NOT NULL,
    name_en VARCHAR(150),
    address_text TEXT,
    latitude NUMERIC(9, 6),
    longitude NUMERIC(9, 6),
    source_name TEXT NOT NULL DEFAULT 'ADMIN_GENERATED',
    is_simulated BOOLEAN NOT NULL DEFAULT true,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (region_id, name_zh)
);

CREATE TABLE property_listings (
    id BIGSERIAL PRIMARY KEY,
    estate_id BIGINT NOT NULL REFERENCES estates(id) ON DELETE CASCADE,
    listing_type VARCHAR(10) NOT NULL CHECK (listing_type IN ('RENT', 'SALE')),
    price_hkd INTEGER NOT NULL CHECK (price_hkd > 0),
    saleable_area_sqft INTEGER CHECK (saleable_area_sqft > 0),
    bedrooms SMALLINT CHECK (bedrooms BETWEEN 0 AND 10),
    building_age INTEGER CHECK (building_age BETWEEN 0 AND 150),
    status VARCHAR(12) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE')),
    is_simulated BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE estate_school_net_mappings (
    id BIGSERIAL PRIMARY KEY,
    estate_id BIGINT NOT NULL REFERENCES estates(id) ON DELETE CASCADE,
    school_net_version_id BIGINT NOT NULL REFERENCES school_net_versions(id) ON DELETE CASCADE,
    mapping_status VARCHAR(15) NOT NULL CHECK (mapping_status IN ('VERIFIED', 'UNVERIFIED', 'REJECTED')),
    scope_note TEXT,
    verification_reason TEXT,
    created_by_user_id BIGINT REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (estate_id, school_net_version_id)
);

CREATE INDEX property_listings_candidate_idx
    ON property_listings (listing_type, status, price_hkd, estate_id);
CREATE INDEX estate_school_net_mappings_search_idx
    ON estate_school_net_mappings (school_net_version_id, mapping_status, estate_id);
CREATE INDEX estates_region_idx ON estates (region_id, is_active);
