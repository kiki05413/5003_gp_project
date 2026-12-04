ALTER TABLE simulation_jobs
    DROP CONSTRAINT IF EXISTS simulation_jobs_replacement_scope_check;

ALTER TABLE simulation_jobs
    ADD CONSTRAINT simulation_jobs_replacement_scope_check
    CHECK (replacement_scope IN ('REGION_AND_SCHOOL_NET', 'MIXED_REGION_AND_SCHOOL_NET'));
