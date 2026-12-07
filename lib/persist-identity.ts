import { resolveIdentities } from "./identity-resolution";

export async function prepareIdentityData() {
  const result = await resolveIdentities();

  const contacts = [];
  const links = [];
  const interactions = [];
  const consents = [];
  const reviews = [];

  const seenEvents = new Set<string>();

  for (const contact of result.contacts) {
    const rows = contact.records.map(l => l.record);

    const named = rows.find(r => r.name_norm);
    const originalName = named
      ? String(
          named.original.customer_name ??
          named.original.full_name ?? ""
        ).trim().replace(/\s+/g, " ")
      : "";

    const [firstName, ...lastName] = originalName
      ? originalName.split(" ")
      : [];

    const city = rows.find(r => r.original.city)
      ?.original.city ?? null;

    let purchases = 0;

    const consentHistory: {
      channel: string;
      granted: boolean;
      date: string;
    }[] = [];

    for (const link of contact.records) {
      const row = link.record;
      const raw = row.original;

      links.push({
        contact_id: contact.id,
        source_name: row.source,
        source_row_id: row.raw_id,
        match_method: link.match_method,
        match_score: link.match_score,
      });

      const social = row.source === "source_social_leads";

      const eventId = String(
        raw.order_id ??
        raw.ticket_id ??
        raw.enquiry_id ??
        ""
      );

      if (!eventId || !row.date_norm) {
        throw new Error("Missing event ID or valid date");
      }

      const eventKey = `${row.source}:${eventId}`;

      if (seenEvents.has(eventKey)) continue;
      seenEvents.add(eventKey);

      if (!social) purchases++;

      interactions.push({
        contact_id: contact.id,
        occurred_at: row.date_norm.toISOString(),
        type: social ? "enquiry" : "purchase",
        handbag_model:
          raw.handbag_model ??
          raw.product_interest ??
          null,
        colour: raw.colour ?? null,
        size: raw.size ?? null,
        amount_eur: social
          ? null
          : raw.amount_eur ?? null,
        channel: social
          ? raw.platform ?? "social"
          : row.source === "source_online_orders"
            ? "online"
            : "popup",
        source_name: row.source,
        source_event_id: eventId,
      });

      const channel = social ? "whatsapp" : "email";

      const granted = social
        ? raw.consent_whatsapp
        : raw.consent_email;

      if (
        typeof granted === "boolean" &&
        row.consent_date_norm
      ) {
        const date =
          row.consent_date_norm.toISOString();

        consents.push({
          contact_id: contact.id,
          channel,
          granted,
          consent_date: date,
          consent_source: row.source,
          source_row_id: row.raw_id,
        });

        consentHistory.push({
          channel,
          granted,
          date,
        });
      }
    }

    function latestConsent(channel: string) {
      const history = consentHistory
        .filter(c => c.channel === channel)
        .sort((a, b) =>
          b.date.localeCompare(a.date)
        );

      if (!history.length) return false;

      const latest = history[0].date;

      return history
        .filter(c => c.date === latest)
        .every(c => c.granted);
    }

    contacts.push({
      contact_id: contact.id,
      first_name: firstName || null,
      last_name: lastName.join(" ") || null,
      email_norm: [...contact.emails][0] ?? null,
      phone_norm: [...contact.phones][0] ?? null,
      city,
      lifecycle_stage:
        purchases > 1
          ? "repeat"
          : purchases === 1
            ? "customer"
            : "prospect",
      consent_email: latestConsent("email"),
      consent_whatsapp: latestConsent("whatsapp"),
    });
  }

  for (const review of result.reviews) {
    const owner = result.contacts.find(c =>
      c.records.some(l => l.record === review.record)
    );

    if (!owner) {
      throw new Error("Review contact not found");
    }

    reviews.push({
      contact_id: owner.id,
      possible_match_id:
        owner.id === review.candidate_id
          ? null
          : review.candidate_id,
      reason: review.reason,
      source_name: review.record.source,
      source_row_id: review.record.raw_id,
      status: "pending",
    });
  }

  return {
    contacts,
    links,
    interactions,
    consents,
    reviews,
    summary: {
      contacts: contacts.length,
      links: links.length,
      interactions: interactions.length,
      consents: consents.length,
      reviews: reviews.length,
      duplicate_events:
        result.total_source_records -
        interactions.length,
    },
  };
}
