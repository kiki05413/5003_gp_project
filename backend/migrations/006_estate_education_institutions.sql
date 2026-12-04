CREATE TABLE education_institutions (
    id BIGSERIAL PRIMARY KEY,
    name_zh VARCHAR(150) NOT NULL UNIQUE,
    education_stage VARCHAR(20) NOT NULL CHECK (education_stage IN ('PRIMARY', 'SECONDARY', 'TERTIARY')),
    is_simulated BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE estate_education_institutions (
    estate_id BIGINT NOT NULL REFERENCES estates(id) ON DELETE CASCADE,
    institution_id BIGINT NOT NULL REFERENCES education_institutions(id),
    PRIMARY KEY (estate_id, institution_id)
);
