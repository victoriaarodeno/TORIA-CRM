# TORIA CRM - Marketing Activation Plan

## 1. Objective

The objective of this activation plan is to transform
consolidated customer data into relevant marketing actions,
while respecting customer consent and data privacy.

TORIA CRM uses dynamic segments that are recalculated
using the latest customer information.

## 2. Segment 1 - Reactivation

### Audience
Contacts who have not interacted with TORIA for at least
nine months.

### Selection criteria
- No interaction in the last nine months.
- Explicit email marketing consent.
- Valid email address.
- All connected data sources.
- No minimum purchase amount.

### Current audience
137 eligible contacts at the time of testing.

### Marketing action
A personalised email sequence presenting new collections
and product inspiration to recover customer interest.

### Main KPI
Reactivation rate.

### Business objective
Recover inactive contacts and encourage new interactions
and future purchases.

## 3. Segment 2 - Prospect Conversion

### Audience
Prospects who have never purchased a TORIA product.

### Selection criteria
- Prospect lifecycle stage.
- No previous purchases.
- Explicit WhatsApp marketing consent.
- Valid phone number.
- All connected data sources.

### Current audience
38 eligible contacts at the time of testing.

### Marketing action
A WhatsApp conversion sequence introducing TORIA products,
their benefits and an exclusive first-purchase incentive.

### Main KPI
First-purchase conversion rate.

### Business objective
Convert interested prospects into first-time customers.

## 4. Reactivation Journey Trigger

### Trigger event
A contact reaches nine months without any recorded
interaction with TORIA.

### Entry conditions
- At least nine months without interaction.
- Valid email address.
- Active email marketing consent.
- No active reactivation suppression.

### Exclusion criteria
- Contacts without email marketing consent.
- Contacts without a valid email address.
- Contacts who have recently interacted with TORIA.
- Contacts under an active suppression period.

### Control group
Eligible contacts are randomly divided into two groups:

- Campaign group: approximately 90%.
- Control group: approximately 10%.

Based on the current audience of 137 contacts:

- Campaign group: 123 contacts.
- Control group: 14 contacts.

These figures represent the proposed allocation.
The groups have not been assigned or activated.

The control group receives no reactivation messages,
allowing TORIA to measure natural customer reactivation.

Group membership should remain fixed throughout
the measurement period.

### Journey sequence

Day 1 - We miss you

An email introducing TORIA's latest collection and
encouraging customers to rediscover the brand.

Day 7 - Rediscover TORIA

A second email with relevant product inspiration,
sent only to contacts who remain eligible and
have not interacted.

Day 14 - End of journey

Contacts who have not responded complete the sequence
and enter a 90-day reactivation suppression period.

### Stop conditions

The journey stops immediately when:

- The contact records a new interaction.
- The contact withdraws marketing consent.
- The contact no longer has a valid email address.
- The journey reaches its final step.

### Suppression rule

Unresponsive contacts are excluded from new reactivation
campaigns for 90 days after completing the sequence.

Consent and eligibility must be checked again before
every proposed marketing communication.

## 5. Campaign Measurement

### Reactivation rate

Reactivation rate =
Contacts with a new qualifying interaction /
Total contacts assigned to the group x 100

A qualifying interaction is a new enquiry or purchase
recorded in the CRM.

### Incremental lift

Incremental lift =
Campaign group reactivation rate -
Control group reactivation rate

The two groups are evaluated during the same
14-day measurement period.

Secondary KPIs:

- Purchase conversion rate.
- Revenue generated.
- Unsubscribe rate.

## 6. Consent and Data Privacy

Marketing consent is a mandatory condition enforced
by the server-side segmentation engine.

Users cannot disable this protection through
the CRM interface.

CSV exports contain only the fields required
for the selected marketing channel.

Saved segments store their criteria as JSON
rather than storing static customer lists.

Every time a segment is reopened or exported,
the audience is recalculated using current CRM data.

## 7. Implementation and Validation

The CRM includes:

- Two working marketing segments.
- Dynamic audience calculation.
- Mandatory consent filtering.
- Segment definitions stored in Supabase.
- Saved segment reopening.
- CSV audience export.
- Audience count validation.

The Reactivation Journey is a proposed activation
design, not an automated campaign execution.

No real marketing communications have been sent.
All customer data used in this academic project
is synthetic.

The proposed campaign timings, control group allocation,
incentives and suppression period are design decisions
made specifically for TORIA.
