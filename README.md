# TORIA | Customer Relationship Management

*Your customers. One single source of truth.*

[Access the live CRM](https://toria-crm-mu.vercel.app/)

## Business Context

TORIA is a fictional handbag brand operating through
three customer touchpoints: an online store, pop-up
stores and social media.

Customer information is fragmented across these sources,
creating duplicate records, inconsistent contact details
and difficulties in understanding customer behaviour.

TORIA CRM consolidates this information into a unified
customer database, enabling better marketing decisions
and consent-based customer activation.

## Data Model

```mermaid
flowchart TD
    A[Online Orders] --> D[Identity Resolution]
    B[Pop-up Sales] --> D
    C[Social Leads] --> D
    D --> E[Contact Source Link]
    E --> F[Unified Contact]
    F --> G[Interactions]
    F --> H[Marketing Consent]
    D --> I[Identity Review]
    F --> J[Dynamic Segments]
    J --> K[CSV Export]
```

## Identity Resolution

The identity resolution process follows five rules:

1. Exact normalised email: automatic matching.
2. Exact normalised phone: matching when email is unavailable.
3. Same phone with different emails: merge and flag for review.
4. Same name and city: manual review, never automatic merging.
5. No reliable match: retain as an individual contact.

| Recorded resolution method | Source rows |
|---|---:|
| Unique contact | 428 |
| Exact email | 150 |
| Exact phone | 80 |
| Phone-email conflict | 12 |
| **Total** | **670** |

The process consolidated 670 source records into
533 customer identities, removing 137 redundant
source records from the unified customer count.

Twelve identity conflicts remain pending manual review.

## Data Quality

| Indicator | Result | Percentage |
|---|---:|---:|
| Usable email | 438 / 533 | 82.2% |
| Marketing consent | 265 / 533 | 49.7% |
| Duplicates merged | 137 / 670 | 20.4% |
| Unresolved source rows | 0 / 670 | 0.0% |
| Inactive for 24 months | 160 / 533 | 30.0% |
| Unreachable contacts | 278 / 533 | 52.2% |

All indicators are calculated dynamically from Supabase.

Only 255 contacts, representing 47.8% of the database,
are currently reachable through a valid marketing
channel with consent.

## Marketing Activation

Two functional dynamic segments were developed:

- **Reactivation:** 137 inactive contacts with email consent.
- **Prospect Conversion:** 38 prospects with WhatsApp consent
  and no previous purchases.

Segments are saved as JSON definitions and recalculated
when reopened. CSV exports include only eligible contacts
and the minimum information required for each channel.

A reactivation journey was designed with a nine-month
inactivity trigger, a control group, stop conditions
and a suppression period.

[View the marketing activation plan](docs/activation-plan.md)

## Technology

- Next.js and TypeScript
- Tailwind CSS
- Supabase and PostgreSQL
- GitHub
- Vercel

[View the data quality SQL](supabase/data_quality.sql)

## Future Improvements

- Implement secure user authentication.
- Develop an identity review management interface.
- Improve customer data completeness and consent collection.
- Integrate marketing automation and campaign measurement.

## Data Privacy

All customer information used in this academic project
is synthetic.

Marketing consent is enforced by the server-side
segmentation engine. No real marketing communications
have been sent.

---

**TORIA CRM — Academic Project | ESIC | 2026**
