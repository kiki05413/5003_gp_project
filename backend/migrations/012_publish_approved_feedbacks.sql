-- Promote legacy approved feedbacks that were reviewed before approval became
-- an atomic publish action. Keep one latest approved signal per estate and do
-- not overwrite an existing administrator-published current revision.
WITH latest_approved AS (
    SELECT DISTINCT ON (estate_id) estate_id, level, reason
    FROM credibility_feedbacks
    WHERE status = 'APPROVED'
    ORDER BY estate_id, updated_at DESC, id DESC
),
admin_account AS (
    SELECT id
    FROM users
    WHERE role = 'ADMIN'
    ORDER BY id
    LIMIT 1
)
INSERT INTO credibility_revisions (estate_id, level, reason, published_by_user_id)
SELECT latest.estate_id, latest.level, latest.reason, admin.id
FROM latest_approved latest
CROSS JOIN admin_account admin
WHERE NOT EXISTS (
    SELECT 1
    FROM credibility_revisions current_revision
    WHERE current_revision.estate_id = latest.estate_id
      AND current_revision.is_current = true
);
