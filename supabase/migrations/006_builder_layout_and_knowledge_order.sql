-- Knowledge item ordering + template visual builder layout
ALTER TABLE chatbot_knowledge_items
  ADD COLUMN IF NOT EXISTS sort_order INTEGER NOT NULL DEFAULT 0;

UPDATE chatbot_knowledge_items AS c
SET sort_order = sub.rn
FROM (
  SELECT
    id,
    ROW_NUMBER() OVER (
      PARTITION BY chatbot_id
      ORDER BY created_at ASC
    ) - 1 AS rn
  FROM chatbot_knowledge_items
) AS sub
WHERE c.id = sub.id;

ALTER TABLE bot_templates
  ADD COLUMN IF NOT EXISTS builder_layout JSONB NOT NULL DEFAULT '[]'::jsonb;
