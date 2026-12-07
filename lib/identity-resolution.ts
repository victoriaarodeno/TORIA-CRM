import { ingestData } from "./ingest";
import { normalizeName } from "./normalisation";

type RecordRow =
  Awaited<ReturnType<typeof ingestData>>["records"][number];

type Link = {
  record: RecordRow;
  match_method: string;
  match_score: number;
  pass: number;
};

type Contact = {
  id: number;
  records: Link[];
  emails: Set<string>;
  phones: Set<string>;
};

export async function resolveIdentities() {
  const { records } = await ingestData();

  const contacts: Contact[] = [];
  const assigned = new Set<RecordRow>();

  const reviews: {
    record: RecordRow;
    candidate_id: number;
    reason: string;
  }[] = [];

  const counts = {
    pass_1_email: 0,
    pass_2_phone: 0,
    pass_3_conflicting_emails: 0,
    pass_4_review: 0,
    pass_5_unique: 0,
  };

  function link(
    contact: Contact,
    row: RecordRow,
    method: string,
    score: number,
    pass: number
  ) {
    if (assigned.has(row)) return;

    contact.records.push({
      record: row,
      match_method: method,
      match_score: score,
      pass,
    });

    if (row.email_norm) contact.emails.add(row.email_norm);
    if (row.phone_norm) contact.phones.add(row.phone_norm);

    assigned.add(row);
  }

  function createContact(): Contact {
    const contact: Contact = {
      id: contacts.length + 1,
      records: [],
      emails: new Set<string>(),
      phones: new Set<string>(),
    };

    contacts.push(contact);
    return contact;
  }

  // PASS 1: EXACT EMAIL MATCH

  const emailGroups = new Map<string, RecordRow[]>();

  for (const row of records) {
    if (!row.email_norm) continue;

    const group = emailGroups.get(row.email_norm) ?? [];
    group.push(row);
    emailGroups.set(row.email_norm, group);
  }

  for (const group of emailGroups.values()) {
    if (group.length < 2) continue;

    const contact = createContact();

    for (const row of group) {
      link(contact, row, "exact_email", 1, 1);
      counts.pass_1_email++;
    }
  }

  // PASS 2: EXACT PHONE WITHOUT EMAIL

  for (const row of records) {
    if (assigned.has(row)) continue;
    if (row.email_norm || !row.phone_norm) continue;

    const candidates = contacts.filter(
      c => c.phones.has(row.phone_norm!)
    );

    if (candidates.length > 1) continue;

    if (candidates.length === 1) {
      link(candidates[0], row, "exact_phone", 0.95, 2);
      counts.pass_2_phone++;
      continue;
    }

    const matches = records.filter(
      r =>
        r !== row &&
        !assigned.has(r) &&
        r.phone_norm === row.phone_norm
    );

    const emails = new Set(
      matches.map(r => r.email_norm).filter(Boolean)
    );

    if (matches.length && emails.size <= 1) {
      const contact = createContact();

      for (const item of [row, ...matches]) {
        link(contact, item, "exact_phone", 0.95, 2);
        counts.pass_2_phone++;
      }
    }
  }

  // PASS 3: SAME PHONE, DIFFERENT EMAILS

  for (const row of records) {
    if (assigned.has(row)) continue;
    if (!row.phone_norm || !row.email_norm) continue;

    const candidates = contacts.filter(
      c =>
        c.phones.has(row.phone_norm!) &&
        c.emails.size > 0 &&
        !c.emails.has(row.email_norm!)
    );

    if (candidates.length === 1) {
      const contact = candidates[0];

      link(contact, row, "phone_email_conflict", 0.75, 3);

      reviews.push({
        record: row,
        candidate_id: contact.id,
        reason: "Same phone with different emails",
      });

      counts.pass_3_conflicting_emails++;
      continue;
    }

    if (candidates.length > 1) continue;

    const matches = records.filter(
      r =>
        r !== row &&
        !assigned.has(r) &&
        r.phone_norm === row.phone_norm &&
        r.email_norm &&
        r.email_norm !== row.email_norm
    );

    if (matches.length) {
      const contact = createContact();

      link(contact, row, "phone_email_conflict", 0.75, 3);
      counts.pass_3_conflicting_emails++;

      for (const item of matches) {
        link(contact, item, "phone_email_conflict", 0.75, 3);

        reviews.push({
          record: item,
          candidate_id: contact.id,
          reason: "Same phone with different emails",
        });

        counts.pass_3_conflicting_emails++;
      }
    }
  }

  // PASS 4: SAME NAME AND CITY - REVIEW ONLY

  const pending = records.filter(r => !assigned.has(r));

  for (const row of pending) {
    const city = normalizeName(row.original.city);

    if (row.name_norm && city) {
      const candidate = contacts.find(c =>
        c.records.some(({ record: r }) =>
          r.name_norm === row.name_norm &&
          normalizeName(r.original.city) === city &&
          !(r.email_norm && r.email_norm === row.email_norm) &&
          !(r.phone_norm && r.phone_norm === row.phone_norm)
        )
      );

      if (candidate) {
        const contact = createContact();

        link(contact, row, "name_city_review", 0.4, 4);

        reviews.push({
          record: row,
          candidate_id: candidate.id,
          reason: "Same name and city - manual review",
        });

        counts.pass_4_review++;
        continue;
      }
    }

    // PASS 5: INDEPENDENT CONTACT

    const contact = createContact();
    link(contact, row, "unique_contact", 1, 5);
    counts.pass_5_unique++;
  }

  return {
    total_source_records: records.length,
    total_contacts: contacts.length,
    total_links: assigned.size,
    merged_records: records.length - contacts.length,
    review_cases: reviews.length,
    counts,
    contacts,
    reviews,
  };
}
