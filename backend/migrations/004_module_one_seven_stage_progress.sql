-- Module 1 gained the documentation-control activity. Reconcile progress that
-- was previously calculated against the original six-activity catalogue.
WITH completion AS (
  SELECT
    mp.user_id,
    COUNT(ap.activity_id) FILTER (WHERE ap.is_completed = TRUE)::int AS completed_count
  FROM module_progress mp
  LEFT JOIN activity_progress ap
    ON ap.user_id = mp.user_id
   AND ap.module_id = mp.module_id
  WHERE mp.module_id = 'module-1'
  GROUP BY mp.user_id
), recalculated AS (
  SELECT
    user_id,
    completed_count,
    ROUND((completed_count::numeric / 7) * 100)::int AS progress_percent
  FROM completion
)
UPDATE module_progress mp
SET
  progress_percent = recalculated.progress_percent,
  status = CASE
    WHEN recalculated.progress_percent = 100 THEN 'completed'
    WHEN recalculated.progress_percent > 0 THEN 'in_progress'
    ELSE 'not_started'
  END,
  completed_at = CASE WHEN recalculated.progress_percent = 100 THEN mp.completed_at ELSE NULL END,
  updated_at = NOW()
FROM recalculated
WHERE mp.user_id = recalculated.user_id
  AND mp.module_id = 'module-1';
