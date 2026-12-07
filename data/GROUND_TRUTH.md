# TORIA — Synthetic data ground truth

All records are invented. Emails use example.com; phones use the UK reserved drama mobile range +44 7700 900000–900999, not real subscriber numbers. The phone normalisation in Phase 5 must explicitly support this range (rather than assume all numbers are Spanish). Cities are fictional customer attributes, not verified residences.

## Counts
- Online orders: 400 rows (385 distinct events + 15 exact duplicate rows).
- Pop-up sales: 150 rows.
- Social leads: 120 rows.
- Total: 670 raw rows; 655 distinct events; 533 underlying fictional people.
- 90 people appear in multiple sources: 20 in all three, 40 online + pop-up only, 30 online + social only.
- 12 people have two distinct emails and the same phone (online repeat events ON0374–ON0385).
- 25 empty emails (ON0100–ON0124); social leads never collect email, by design.
- 8 phone values in the name field (ON0130–ON0137).
- 15 exact duplicates (online rows 386–400 copy rows 200–214).
- 30 popup emails have uppercase and surrounding spaces (POP0001–POP0030).
- 50 social names transformed to uppercase and stripped of accents where present (SOC0001–SOC0050).
- 50 social phone values have spaces removed (SOC0001–SOC0050).
- Dates: online ISO yyyy-mm-dd; popup and social dd/mm/yyyy, including nonempty consent dates.
- Consent values include granted, denied and unknown; no messages should be sent.

The row-level ground truth is in ground_truth_rows.csv; do not use synthetic_person_id as an input to identity resolution. It is an evaluation label only. 533 underlying people is an expected truth count, not a promise that every person can be resolved automatically. All cross-source overlap counts refer to people, not merges. Product names and prices are simulation assumptions.

CSV headers match the source tables, omitting raw_id because PostgreSQL generates it. Blank values should be imported as SQL NULL. Preserve source rows, including duplicates. Do not populate contact directly in Phase 4.
