import "server-only";
import { supabaseRead } from "./supabase-server";

export type Criteria = {
  segment: "reactivation" | "conversion";
  channel: "email" | "whatsapp";
  inactiveMonths: number;
  minSpend: number;
  source: string;
};

type Contact = {
  contact_id: number;
  first_name: string | null;
  last_name: string | null;
  email_norm: string | null;
  phone_norm: string | null;
  lifecycle_stage: string;
  consent_email: boolean | null;
  consent_whatsapp: boolean | null;
};

type Interaction = {
  contact_id: number;
  occurred_at: string;
  type: string;
  amount_eur: number | null;
};

type SourceLink = {
  contact_id: number;
  source_name: string;
};

export async function buildAudience(criteria: Criteria) {
  if (
    !["email", "whatsapp"].includes(criteria.channel) ||
    !["reactivation", "conversion"].includes(criteria.segment) ||
    !Number.isInteger(criteria.inactiveMonths) ||
    criteria.inactiveMonths < 1 ||
    criteria.inactiveMonths > 60 ||
    !Number.isFinite(criteria.minSpend) ||
    criteria.minSpend < 0 ||
    ![
      "all",
      "source_online_orders",
      "source_popup_sales",
      "source_social_leads",
    ].includes(criteria.source)
  ) {
    throw new Error("Invalid segment criteria");
  }

  const consentFilter =
    criteria.channel === "email"
      ? "consent_email=eq.true&email_norm=not.is.null"
      : "consent_whatsapp=eq.true&phone_norm=not.is.null";

  const [contacts, interactions, links] =
    await Promise.all([
      supabaseRead<Contact>(
        "contact",
        `select=contact_id,first_name,last_name,email_norm,phone_norm,lifecycle_stage,consent_email,consent_whatsapp&${consentFilter}&order=contact_id.asc`
      ),
      supabaseRead<Interaction>(
        "interaction",
        "select=contact_id,occurred_at,type,amount_eur"
      ),
      supabaseRead<SourceLink>(
        "contact_source_link",
        "select=contact_id,source_name"
      ),
    ]);

  const now = new Date();
  const cutoff = new Date(now);

  const originalDay = cutoff.getUTCDate();
  cutoff.setUTCDate(1);
  cutoff.setUTCMonth(
    cutoff.getUTCMonth() - criteria.inactiveMonths
  );

  const lastDay = new Date(
    Date.UTC(
      cutoff.getUTCFullYear(),
      cutoff.getUTCMonth() + 1,
      0
    )
  ).getUTCDate();

  cutoff.setUTCDate(Math.min(originalDay, lastDay));

  const audience = [];

  for (const contact of contacts) {
    const eligible =
      criteria.channel === "email"
        ? contact.consent_email === true &&
          /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
            contact.email_norm ?? ""
          )
        : contact.consent_whatsapp === true &&
          /^\+[1-9]\d{7,14}$/.test(
            contact.phone_norm ?? ""
          );

    if (!eligible) continue;

    const history = interactions.filter(
      (item) => item.contact_id === contact.contact_id
    );

    const purchases = history.filter(
      (item) => item.type.toLowerCase() === "purchase"
    );

    const totalSpend = purchases.reduce(
      (sum, item) => sum + Number(item.amount_eur ?? 0),
      0
    );

    const dates = history
      .map((item) => new Date(item.occurred_at).getTime())
      .filter((date) => Number.isFinite(date));

    const lastInteraction = dates.length
      ? Math.max(...dates)
      : null;

    const sources = [...new Set(
      links
        .filter(
          (link) => link.contact_id === contact.contact_id
        )
        .map((link) => link.source_name)
    )];

    if (criteria.segment === "reactivation") {
      if (
        lastInteraction === null ||
        lastInteraction > cutoff.getTime()
      ) {
        continue;
      }
    }

    if (criteria.segment === "conversion") {
      if (
        purchases.length !== 0 ||
        contact.lifecycle_stage.toLowerCase() !== "prospect"
      ) {
        continue;
      }
    }

    if (totalSpend < criteria.minSpend) continue;

    if (
      criteria.source !== "all" &&
      !sources.includes(criteria.source)
    ) {
      continue;
    }

    audience.push({
      contact_id: contact.contact_id,
      first_name: contact.first_name,
      last_name: contact.last_name,
      channel: criteria.channel,
      destination:
        criteria.channel === "email"
          ? contact.email_norm
          : contact.phone_norm,
    });
  }

  return audience;
}
