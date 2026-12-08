-- ============================================================================
-- Migration: 20261205000001_update_seo_liberia_keywords.sql
-- Purpose:
--   Upgrade legacy uncustomized `seo` defaults in `public.landing_page_content`
--   with Erudian & Liberia school management SEO title, description, and keywords.
-- ============================================================================

UPDATE public.landing_page_content
SET content = jsonb_set(
  jsonb_set(
    jsonb_set(
      content,
      '{metaTitle}',
      to_jsonb('Erudian360 — Best School Management System in Liberia'::text)
    ),
    '{metaDescription}',
    to_jsonb('Erudian (Erudian360) is the best school management system in Liberia for K-12 schools, universities, and vocational centers. Manage fees, grades & attendance.'::text)
  ),
  '{keywords}',
  '[
    "Erudian",
    "Erudian360",
    "Erudian school management system",
    "school management system in Liberia",
    "best school management system in Liberia",
    "school management system Liberia",
    "school management software Liberia",
    "Liberia school ERP",
    "school administration software Monrovia",
    "university management system Liberia",
    "high school management system Liberia",
    "K-12 school management software Liberia",
    "vocational school management system Liberia",
    "student portal software Liberia",
    "school fee management system Liberia",
    "WASSCE and transcript software Liberia",
    "school management system West Africa"
  ]'::jsonb
),
updated_at = NOW()
WHERE section_key = 'seo'
  AND (
    content->>'metaTitle' IN (
      'Erudian360 — Smart Multi-Tenant School Management SaaS Platform',
      'Erudian360 — All-in-One School Management Platform'
    )
    OR NOT (content->'keywords' ? 'school management system in Liberia')
  );
