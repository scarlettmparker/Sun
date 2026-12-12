-- V68 adds question type and answer options; existing rows are classified once.
ALTER TABLE jocasta_questions ADD COLUMN IF NOT EXISTS type VARCHAR(16);
ALTER TABLE jocasta_questions ADD COLUMN IF NOT EXISTS options JSONB;

UPDATE jocasta_questions
SET type = CASE WHEN stem LIKE '%____%' THEN 'FILL' ELSE 'SHORT' END
WHERE type IS NULL;

ALTER TABLE jocasta_questions ALTER COLUMN type SET NOT NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'jocasta_questions_type_check'
  ) THEN
    ALTER TABLE jocasta_questions
      ADD CONSTRAINT jocasta_questions_type_check
      CHECK (type IN ('MCQ', 'FILL', 'SHORT'));
  END IF;
END $$;
