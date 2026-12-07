import {
  normalizeEmail,
  normalizePhone,
  normalizeName,
  normalizeDate,
} from "./normalisation";

type RawRow = Record<string, unknown>;

const sources = [
  {
    table: "source_online_orders",
    email: "email",
    phone: "phone",
    name: "customer_name",
    date: "order_date",
  },
  {
    table: "source_popup_sales",
    email: "customer_email",
    phone: null,
    name: null,
    date: "sale_date",
  },
  {
    table: "source_social_leads",
    email: null,
    phone: "phone",
    name: "full_name",
    date: "enquiry_date",
  },
] as const;

export async function ingestData() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;

  if (!url || !key) {
    throw new Error("Missing Supabase configuration");
  }

  const records = [];
  const summary = [];

  for (const source of sources) {
    const response = await fetch(
      `${url}/rest/v1/${source.table}?select=*&order=raw_id.asc`,
      {
        headers: {
          apikey: key,
        },
        cache: "no-store",
      }
    );

    if (!response.ok) {
      throw new Error(`Unable to read ${source.table}`);
    }

    const rows: RawRow[] = await response.json();

    const nulls = {
      email: 0,
      phone: 0,
      name: 0,
      date: 0,
      consent_date: 0,
    };

    for (const row of rows) {
      const email = normalizeEmail(
        source.email ? row[source.email] : null
      );

      const phone = normalizePhone(
        source.phone ? row[source.phone] : null
      );

      const name = normalizeName(
        source.name ? row[source.name] : null
      );

      const date = normalizeDate(row[source.date]);
      const consentDate = normalizeDate(row.consent_date);

      if (source.email && email === null) nulls.email++;
      if (source.phone && phone === null) nulls.phone++;
      if (source.name && name === null) nulls.name++;
      if (date === null) nulls.date++;
      if (consentDate === null) nulls.consent_date++;

      records.push({
        source: source.table,
        raw_id: row.raw_id,
        original: row,
        email_norm: email,
        phone_norm: phone,
        name_norm: name,
        date_norm: date,
        consent_date_norm: consentDate,
      });
    }

    summary.push({
      source: source.table,
      total_records: rows.length,
      null_values: nulls,
      fields_not_collected: [
        ...(source.email ? [] : ["email"]),
        ...(source.phone ? [] : ["phone"]),
        ...(source.name ? [] : ["name"]),
      ],
    });
  }

  return {
    total_records: records.length,
    summary,
    records,
  };
}
