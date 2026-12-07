BEGIN;

-- 1. CONTACT
CREATE TABLE public.contact (
    contact_id BIGSERIAL PRIMARY KEY,
    first_name TEXT,
    last_name TEXT,
    email_norm TEXT,
    phone_norm TEXT,
    city TEXT,
    lifecycle_stage TEXT NOT NULL DEFAULT 'prospect'
        CHECK (lifecycle_stage IN
        ('prospect', 'customer', 'repeat', 'lapsed')),
    consent_email BOOLEAN NOT NULL DEFAULT FALSE,
    consent_whatsapp BOOLEAN NOT NULL DEFAULT FALSE,
    merged_into BIGINT REFERENCES public.contact(contact_id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CHECK (merged_into IS DISTINCT FROM contact_id)
);

-- 2. ONLINE ORDERS
CREATE TABLE public.source_online_orders (
    raw_id BIGSERIAL PRIMARY KEY,
    order_id TEXT NOT NULL,
    customer_name TEXT,
    email TEXT,
    phone TEXT,
    city TEXT,
    handbag_model TEXT,
    colour TEXT,
    size TEXT,
    order_date TEXT,
    amount_eur NUMERIC(10,2),
    consent_email BOOLEAN,
    consent_date TEXT
);

-- 3. POP-UP SALES
CREATE TABLE public.source_popup_sales (
    raw_id BIGSERIAL PRIMARY KEY,
    ticket_id TEXT NOT NULL,
    customer_email TEXT,
    handbag_model TEXT,
    colour TEXT,
    size TEXT,
    sale_date TEXT,
    amount_eur NUMERIC(10,2),
    consent_email BOOLEAN,
    consent_date TEXT
);

-- 4. SOCIAL MEDIA LEADS
CREATE TABLE public.source_social_leads (
    raw_id BIGSERIAL PRIMARY KEY,
    enquiry_id TEXT NOT NULL,
    full_name TEXT,
    phone TEXT,
    city TEXT,
    platform TEXT,
    product_interest TEXT,
    budget_eur NUMERIC(10,2),
    enquiry_date TEXT,
    consent_whatsapp BOOLEAN,
    consent_date TEXT
);

-- 5. CONTACT SOURCE LINK
CREATE TABLE public.contact_source_link (
    link_id BIGSERIAL PRIMARY KEY,
    contact_id BIGINT NOT NULL
        REFERENCES public.contact(contact_id),
    source_name TEXT NOT NULL,
    source_row_id BIGINT NOT NULL,
    match_method TEXT NOT NULL,
    match_score NUMERIC(4,3)
        CHECK (match_score BETWEEN 0 AND 1),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (source_name, source_row_id)
);

-- 6. INTERACTION
CREATE TABLE public.interaction (
    interaction_id BIGSERIAL PRIMARY KEY,
    contact_id BIGINT NOT NULL
        REFERENCES public.contact(contact_id),
    occurred_at TIMESTAMPTZ NOT NULL,
    type TEXT NOT NULL
        CHECK (type IN ('purchase', 'enquiry')),
    handbag_model TEXT,
    colour TEXT,
    size TEXT,
    amount_eur NUMERIC(10,2),
    channel TEXT,
    source_name TEXT NOT NULL,
    source_event_id TEXT NOT NULL,
    UNIQUE (source_name, source_event_id)
);

-- 7. SEGMENT
CREATE TABLE public.segment (
    segment_id BIGSERIAL PRIMARY KEY,
    segment_name TEXT NOT NULL,
    description TEXT,
    criteria JSONB NOT NULL,
    target_channel TEXT NOT NULL
        CHECK (target_channel IN ('email', 'whatsapp')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. CONSENT HISTORY
CREATE TABLE public.consent (
    consent_id BIGSERIAL PRIMARY KEY,
    contact_id BIGINT NOT NULL
        REFERENCES public.contact(contact_id),
    channel TEXT NOT NULL
        CHECK (channel IN ('email', 'whatsapp')),
    granted BOOLEAN NOT NULL,
    consent_date TIMESTAMPTZ NOT NULL,
    consent_source TEXT NOT NULL,
    source_row_id BIGINT
);

-- 9. IDENTITY REVIEW
CREATE TABLE public.identity_review (
    review_id BIGSERIAL PRIMARY KEY,
    contact_id BIGINT NOT NULL
        REFERENCES public.contact(contact_id),
    possible_match_id BIGINT NOT NULL
        REFERENCES public.contact(contact_id),
    reason TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending'
        CHECK (status IN
        ('pending', 'approved', 'rejected')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CHECK (contact_id <> possible_match_id)
);

-- DATABASE SECURITY
ALTER TABLE public.contact ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.source_online_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.source_popup_sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.source_social_leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_source_link ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interaction ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.segment ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consent ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.identity_review ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE
    public.contact,
    public.source_online_orders,
    public.source_popup_sales,
    public.source_social_leads,
    public.contact_source_link,
    public.interaction,
    public.segment,
    public.consent,
    public.identity_review
FROM anon, authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
    public.contact,
    public.source_online_orders,
    public.source_popup_sales,
    public.source_social_leads,
    public.contact_source_link,
    public.interaction,
    public.segment,
    public.consent,
    public.identity_review
TO service_role;

GRANT USAGE, SELECT ON ALL SEQUENCES
IN SCHEMA public TO service_role;

COMMIT;
