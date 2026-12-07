-- TORIA CRM
-- Phase 9: Data Quality Panel
-- Live data quality metrics

CREATE OR REPLACE VIEW public.data_quality_metrics AS

WITH contact_metrics AS (
    SELECT
        c.contact_id,

        COALESCE(
            c.email_norm ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$',
            false
        ) AS valid_email,

        COALESCE(
            c.phone_norm ~ '^\+[1-9][0-9]{7,14}$',
            false
        ) AS valid_phone,

        COALESCE(c.consent_email, false)
            AS email_consent,

        COALESCE(c.consent_whatsapp, false)
            AS whatsapp_consent,

        (
            SELECT MAX(i.occurred_at)
            FROM public.interaction i
            WHERE i.contact_id = c.contact_id
        ) AS last_interaction

    FROM public.contact c
),

source_metrics AS (
    SELECT
        (SELECT COUNT(*) FROM public.source_online_orders)
        + (SELECT COUNT(*) FROM public.source_popup_sales)
        + (SELECT COUNT(*) FROM public.source_social_leads)
        AS total_source_rows
),

linked_metrics AS (
    SELECT
        COUNT(DISTINCT (source_name, source_row_id))
            AS linked_rows,

        COUNT(DISTINCT contact_id)
            AS linked_contacts

    FROM public.contact_source_link
    WHERE contact_id IS NOT NULL
)

SELECT
    COUNT(*) AS total_contacts,

    -- Metric 1: Contacts with a usable email
    COUNT(*) FILTER (
        WHERE valid_email
    ) AS usable_email,

    -- Metric 2: Contacts with marketing consent
    COUNT(*) FILTER (
        WHERE email_consent OR whatsapp_consent
    ) AS contacts_with_consent,

    (SELECT total_source_rows FROM source_metrics)
        AS total_source_rows,

    -- Metric 3: Duplicates found and merged
    (SELECT linked_rows - linked_contacts
     FROM linked_metrics)
        AS duplicates_merged,

    -- Metric 4: Source rows left unresolved
    (SELECT total_source_rows FROM source_metrics)
    - (SELECT linked_rows FROM linked_metrics)
        AS unresolved_source_rows,

    -- Metric 5: Contacts inactive for 24 months
    COUNT(*) FILTER (
        WHERE last_interaction IS NULL
        OR last_interaction <= NOW() - INTERVAL '24 months'
    ) AS inactive_24_months,

    -- Metric 6: Contacts reachable on no channel
    COUNT(*) FILTER (
        WHERE NOT (
            (valid_email AND email_consent)
            OR
            (valid_phone AND whatsapp_consent)
        )
    ) AS unreachable_contacts,

    -- Additional metric: pending identity reviews
    (SELECT COUNT(*)
     FROM public.identity_review
     WHERE status = 'pending')
        AS pending_identity_reviews

FROM contact_metrics;

-- Restrict access to the server-side role

REVOKE ALL ON public.data_quality_metrics
FROM PUBLIC, anon, authenticated;

GRANT SELECT ON public.data_quality_metrics
TO service_role;
