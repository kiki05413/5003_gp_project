-- Backfill the one-to-many secondary-school-net relation for estates that
-- were generated before the multi-stage mapping behavior was introduced.
INSERT INTO estate_school_net_mappings (
    estate_id, school_net_version_id, mapping_status, scope_note,
    verification_reason, created_by_user_id
)
SELECT DISTINCT e.id, snv.id, 'VERIFIED', 'Secondary One regional association',
       'Backfilled for local Demo one-to-many education mapping.', primary_mapping.created_by_user_id
FROM estates e
JOIN regions r ON r.id = e.region_id
JOIN estate_school_net_mappings primary_mapping
  ON primary_mapping.estate_id = e.id AND primary_mapping.mapping_status = 'VERIFIED'
JOIN school_net_versions primary_version
  ON primary_version.id = primary_mapping.school_net_version_id
JOIN school_nets primary_net
  ON primary_net.id = primary_version.school_net_id AND primary_net.education_stage = 'PRIMARY'
JOIN school_nets sn
  ON sn.education_stage = 'SECONDARY'
 AND sn.net_code LIKE CASE r.code WHEN 'HKI' THEN 'HK%' WHEN 'KLN' THEN 'KL%' WHEN 'NT' THEN 'NT%' ELSE '__NO_REGION__' END
JOIN school_net_versions snv
  ON snv.school_net_id = sn.id
 AND snv.admission_year = (
     SELECT MAX(secondary_version.admission_year)
     FROM school_net_versions secondary_version
     JOIN school_nets secondary_net ON secondary_net.id = secondary_version.school_net_id
     WHERE secondary_net.education_stage = 'SECONDARY'
 )
WHERE e.is_simulated = true
ON CONFLICT (estate_id, school_net_version_id) DO NOTHING;
