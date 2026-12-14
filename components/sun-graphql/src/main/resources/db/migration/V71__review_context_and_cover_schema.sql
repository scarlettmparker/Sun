-- V71 adds coverImageKey to review attributes and seeds the reviewContext permission.

UPDATE gaia_property_set_schemas
SET properties = properties || '{"coverImageKey":{"type":"string"}}'::jsonb,
    lastupdatedat = CURRENT_TIMESTAMP
WHERE owner_key = 'Blog'
  AND name = 'review-attributes';

INSERT INTO gaia_role_permissions (id, role_id, permission, createdat, lastupdatedat)
SELECT gen_random_uuid(), rp.role_id, 'graphql.briareus.reviewContext',
  CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
FROM gaia_role_permissions rp
WHERE rp.permission = 'graphql.briareus.blogDetail'
ON CONFLICT (role_id, permission) DO NOTHING;

INSERT INTO gaia_account_permissions (id, account_id, permission, createdat, lastupdatedat)
SELECT gen_random_uuid(), ap.account_id, 'graphql.briareus.reviewContext',
  CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
FROM gaia_account_permissions ap
WHERE ap.permission = 'graphql.briareus.blogDetail'
ON CONFLICT (account_id, permission) DO NOTHING;
