CREATE TABLE operation_logs (
    id BIGSERIAL PRIMARY KEY,
    actor_user_id BIGINT NOT NULL REFERENCES users(id),
    action VARCHAR(80) NOT NULL,
    resource_type VARCHAR(40) NOT NULL,
    resource_id BIGINT,
    details JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX operation_logs_created_idx ON operation_logs (created_at DESC, id DESC);
CREATE INDEX operation_logs_actor_idx ON operation_logs (actor_user_id, created_at DESC);
