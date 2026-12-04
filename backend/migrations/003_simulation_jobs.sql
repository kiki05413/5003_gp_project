CREATE TABLE simulation_jobs (
    id BIGSERIAL PRIMARY KEY,
    requested_by_user_id BIGINT NOT NULL REFERENCES users(id),
    region_id BIGINT NOT NULL REFERENCES regions(id),
    school_net_version_id BIGINT NOT NULL REFERENCES school_net_versions(id),
    parameters JSONB NOT NULL,
    random_seed BIGINT NOT NULL,
    replacement_scope VARCHAR(40) NOT NULL CHECK (replacement_scope = 'REGION_AND_SCHOOL_NET'),
    status VARCHAR(12) NOT NULL CHECK (status IN ('RUNNING', 'SUCCEEDED', 'FAILED')),
    estate_count INTEGER NOT NULL DEFAULT 0,
    listing_count INTEGER NOT NULL DEFAULT 0,
    error_message TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    completed_at TIMESTAMPTZ
);

CREATE INDEX simulation_jobs_scope_idx ON simulation_jobs (region_id, school_net_version_id, created_at DESC);
