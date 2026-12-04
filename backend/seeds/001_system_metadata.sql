INSERT INTO system_metadata (metadata_key, metadata_value)
VALUES
    ('project_name', 'School Net and Property Matcher'),
    ('data_mode', 'SIMULATED_BUSINESS_DATA'),
    ('demo_runtime', 'MACOS_LOCAL_NATIVE')
ON CONFLICT (metadata_key) DO UPDATE
SET metadata_value = EXCLUDED.metadata_value,
    updated_at = now();
