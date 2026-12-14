-- V70 adds key detail tags, canonicalizes review file remote objects, and backfills review tags.

CREATE TABLE IF NOT EXISTS dionysus_key_tags (
  id uuid PRIMARY KEY,
  createdat timestamp(6) without time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_by uuid,
  lastupdatedat timestamp(6) without time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_updated_by uuid,
  slug character varying(255) NOT NULL UNIQUE,
  name character varying(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS dionysus_key_detail_tags (
  key_detail_id uuid NOT NULL REFERENCES dionysus_key_detail(id) ON DELETE CASCADE,
  tag_id uuid NOT NULL REFERENCES dionysus_key_tags(id) ON DELETE CASCADE,
  PRIMARY KEY (key_detail_id, tag_id)
);

INSERT INTO dionysus_key_tags (id, createdat, lastupdatedat, slug, name)
VALUES (gen_random_uuid(), CURRENT_TIMESTAMP, CURRENT_TIMESTAMP,
  'reviewable-media', 'Reviewable media')
ON CONFLICT (slug) DO NOTHING;

UPDATE briareus_posts p
SET remote_object = (
  SELECT jsonb_agg(
    CASE
      WHEN e.elem LIKE 'mame:rom:%' THEN to_jsonb('dionysus:key:emulator/' || substr(e.elem, 10))
      ELSE to_jsonb(e.elem)
    END ORDER BY e.ordinality
  )
  FROM jsonb_array_elements_text(p.remote_object) WITH ORDINALITY AS e(elem, ordinality)
)
FROM briareus_blog_post_types t
WHERE p.type_id = t.id
  AND t.name = 'REVIEW'
  AND p.remote_object IS NOT NULL
  AND EXISTS (
    SELECT 1 FROM jsonb_array_elements_text(p.remote_object) AS x(elem)
    WHERE x.elem LIKE 'mame:rom:%'
  );

INSERT INTO dionysus_key_detail_tags (key_detail_id, tag_id)
SELECT DISTINCT kd.id, kt.id
FROM briareus_posts p
JOIN briareus_blog_post_types t ON t.id = p.type_id AND t.name = 'REVIEW'
CROSS JOIN LATERAL jsonb_array_elements_text(p.remote_object) AS e(ro)
CROSS JOIN LATERAL (
  SELECT
    split_part(substr(e.ro, length('dionysus:key:') + 1), '/', 1) AS bucket,
    substr(
      substr(e.ro, length('dionysus:key:') + 1),
      strpos(substr(e.ro, length('dionysus:key:') + 1), '/') + 1
    ) AS keypath
) parts
JOIN dionysus_key_detail kd
  ON kd.bucket = parts.bucket
 AND kd.keypath = parts.keypath
 AND kd.status = 'ACTIVE'
CROSS JOIN dionysus_key_tags kt
WHERE p.remote_object IS NOT NULL
  AND e.ro LIKE 'dionysus:key:%'
  AND strpos(substr(e.ro, length('dionysus:key:') + 1), '/') > 0
  AND kt.slug = 'reviewable-media'
ON CONFLICT (key_detail_id, tag_id) DO NOTHING;
