# TORIA CRM — Data Model

## Entity Relationship Diagram

```mermaid
erDiagram

    SOURCE_ONLINE_ORDERS {
        bigint raw_id PK
    }

    SOURCE_POPUP_SALES {
        bigint raw_id PK
    }

    SOURCE_SOCIAL_LEADS {
        bigint raw_id PK
    }

    CONTACT {
        bigint contact_id PK
        text first_name
        text last_name
        text email_norm
        text phone_norm
        text city
        text lifecycle_stage
        boolean consent_email
        boolean consent_whatsapp
        bigint merged_into FK
    }

    CONTACT_SOURCE_LINK {
        bigint link_id PK
        bigint contact_id FK
        text source_name
        text source_row_id
        text match_method
        numeric match_score
    }

    INTERACTION {
        bigint interaction_id PK
        bigint contact_id FK
        timestamptz occurred_at
        text type
        numeric amount_eur
        text channel
        text source_name
        text source_event_id
    }

    CONSENT {
        bigint consent_id PK
        bigint contact_id FK
    }

    IDENTITY_REVIEW {
        bigint review_id PK
        bigint contact_id FK
        bigint possible_match_id FK
        text reason
        text status
    }

    SEGMENT {
        bigint segment_id PK
        text segment_name
        text description
        jsonb criteria
        text target_channel
        timestamptz created_at
    }

    CONTACT ||--o{ CONTACT_SOURCE_LINK : links
    CONTACT ||--o{ INTERACTION : generates
    CONTACT ||--o{ CONSENT : records
    CONTACT ||--o{ IDENTITY_REVIEW : requires
    CONTACT ||--o{ IDENTITY_REVIEW : possible_match
    CONTACT |o--o{ CONTACT : merged_into

```

## Model Explanation

TORIA CRM uses a relational data model centred on the
Contact entity, which represents the unified identity
of an individual customer.

Customer information originates from three independent
sources:

- Online orders: 400 source records.
- Pop-up sales: 150 source records.
- Social leads: 120 source records.

The original source records are preserved.

The Contact Source Link table connects source records
to consolidated contacts through source_name and
source_row_id. These are logical source references,
not direct foreign keys to the three source tables.

Each contact can have multiple source links,
interactions, consent records and identity reviews.

The merged_into field provides a self-referencing
relationship for merged contact identifiers.

The Segment table stores dynamic audience definitions
as JSON rather than fixed customer lists.

Segment membership is calculated dynamically and
does not require a permanent contact-segment
relationship.

## Relationships and Cardinalities

| Relationship | Cardinality |
|---|---|
| Contact - Contact Source Link | One-to-many |
| Contact - Interaction | One-to-many |
| Contact - Consent | One-to-many |
| Contact - Identity Review | One-to-many |
| Possible Contact - Identity Review | One-to-many |
| Contact - Merged Contact | Self-referencing |
| Segment - Audience | Dynamic, rule-based |

PK: Primary Key.
FK: Foreign Key.

## Identity Resolution Rules

| Pass | Rule | Recorded source rows |
|---|---|---:|
| 1 | Exact normalised email | 150 |
| 2 | Exact phone when email is unavailable | 80 |
| 3 | Same phone with different emails: merge and flag | 12 |
| 4 | Same name and city: manual review, no automatic merge | 0 recorded |
| 5 | No reliable match: individual contact | 428 |
| **Total** | | **670** |

These figures represent the recorded source-link
classification, not the number of duplicate
customer identities removed.

## Validation Results

| Database indicator | Total |
|---|---:|
| Original source records | 670 |
| Consolidated contacts | 533 |
| Contact source links | 670 |
| Redundant source records consolidated | 137 |
| Unique interactions | 655 |
| Consent records | 484 |
| Pending identity reviews | 12 |

The identity resolution process preserves traceability
between the original source records and the consolidated
customer identities.

Weak identity matches must not be automatically merged.

The 12 pending reviews correspond to contacts with
the same phone number but different email addresses.

All customer data is synthetic and was generated
exclusively for this academic project.

---

**TORIA CRM | ESIC | 2026**
