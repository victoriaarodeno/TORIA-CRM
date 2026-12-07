import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { supabaseRead } from "../../../lib/supabase-server";

type Contact = {
  contact_id: number;
  first_name: string | null;
  last_name: string | null;
  email_norm: string | null;
  phone_norm: string | null;
  city: string | null;
  lifecycle_stage: string;
  consent_email: boolean | null;
  consent_whatsapp: boolean | null;
};

type Interaction = {
  interaction_id: number;
  occurred_at: string;
  type: string;
  handbag_model: string | null;
  colour: string | null;
  size: string | null;
  amount_eur: number | null;
  channel: string | null;
  source_name: string;
  source_event_id: string;
};

type SourceLink = {
  link_id: number;
  source_name: string;
  source_row_id: number;
  match_method: string;
  match_score: number | null;
};

type Props = {
  params: Promise<{ id: string }>;
};

function sourceLabel(source: string) {
  const labels: Record<string, string> = {
    source_online_orders: "Online store",
    source_popup_sales: "Pop-up store",
    source_social_leads: "Social media",
  };

  return labels[source] ?? source;
}

function ConsentBadge({ value }: {
  value: boolean | null;
}) {
  return (
    <span className={`rounded-full px-3 py-1 text-xs ${
      value === true
        ? "bg-[#E3EDE3] text-[#35643A]"
        : "bg-[#F1EBE2] text-[#695646]"
    }`}>
      {value === true ? "Granted" : "Not granted"}
    </span>
  );
}

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

async function ContactDetail({ params }: Props) {
  const { id } = await params;

  if (!/^[1-9]\d*$/.test(id)) {
    notFound();
  }

  const [contacts, interactions, links] =
    await Promise.all([
      supabaseRead<Contact>(
        "contact",
        `select=*&contact_id=eq.${id}`
      ),
      supabaseRead<Interaction>(
        "interaction",
        `select=*&contact_id=eq.${id}&order=occurred_at.desc`
      ),
      supabaseRead<SourceLink>(
        "contact_source_link",
        `select=*&contact_id=eq.${id}&order=link_id.asc`
      ),
    ]);

  const contact = contacts[0];

  if (!contact) {
    notFound();
  }

  const name = [
    contact.first_name,
    contact.last_name,
  ].filter(Boolean).join(" ") || "Unknown name";

  const initials = name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("");

  const sources = [...new Set(
    links.map((link) => link.source_name)
  )];

  return (
    <div className="mx-auto max-w-7xl">
      <p className="mb-6 text-xs tracking-widest text-[#89735E]">
        TORIA / CONTACTS / #{contact.contact_id}
      </p>

      <Link
        href="/contacts"
        className="text-sm text-[#89735E] hover:underline"
      >
        ← Back to contacts
      </Link>

      <div className="my-8 flex flex-wrap items-center gap-5">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#E8DED0] font-serif text-3xl">
          {initials}
        </div>

        <div>
          <p className="mb-2 text-xs tracking-[0.3em] text-[#89735E]">
            CUSTOMER PROFILE
          </p>

          <h1 className="font-serif text-5xl">
            {name}
          </h1>

          <p className="mt-3 text-sm text-[#89735E]">
            Contact #{contact.contact_id}
            {" · "}
            {contact.city || "Unknown city"}
          </p>
        </div>

        <span className="rounded-full bg-[#F1EBE2] px-4 py-2 text-sm capitalize">
          {contact.lifecycle_stage}
        </span>
      </div>

      <div className="mb-8 grid gap-5 md:grid-cols-3">
        {[
          { label: "Interactions", value: interactions.length },
          { label: "Connected sources", value: sources.length },
          { label: "Original records", value: links.length },
        ].map((metric) => (
          <div
            key={metric.label}
            className="rounded-xl border border-[#E5DCD0] bg-white p-6"
          >
            <p className="text-sm text-[#89735E]">
              {metric.label}
            </p>
            <p className="mt-3 font-serif text-4xl">
              {metric.value}
            </p>
          </div>
        ))}
      </div>

      <div className="mb-8 grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-[#E5DCD0] bg-white p-6">
          <h2 className="mb-6 font-serif text-2xl">
            Contact information
          </h2>

          <div className="space-y-5 text-sm">
            {[
              ["CRM identifier", contact.contact_id],
              ["Full name", name],
              ["Email", contact.email_norm],
              ["Phone", contact.phone_norm],
              ["City", contact.city],
              ["Lifecycle stage", contact.lifecycle_stage],
            ].map(([label, value]) => (
              <div key={label}>
                <p className="mb-1 text-xs text-[#89735E]">
                  {label}
                </p>
                <p className="break-all">
                  {value ?? "Not available"}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-[#E5DCD0] bg-white p-6">
          <h2 className="mb-6 font-serif text-2xl">
            Consent & channels
          </h2>

          <div className="mb-5 flex items-center justify-between text-sm">
            <span>Email marketing</span>
            <ConsentBadge value={contact.consent_email} />
          </div>

          <div className="mb-6 flex items-center justify-between text-sm">
            <span>WhatsApp marketing</span>
            <ConsentBadge value={contact.consent_whatsapp} />
          </div>

          <p className="rounded-lg bg-[#F8F5EF] p-4 text-xs leading-relaxed text-[#695646]">
            Only explicitly granted consent is considered
            permission for marketing communications.
            A usable contact address is also required.
          </p>

          <h3 className="mb-4 mt-8 font-serif text-xl">
            Connected sources
          </h3>

          <div className="flex flex-wrap gap-2">
            {sources.map((source) => (
              <span
                key={source}
                className="rounded-full bg-[#F1EBE2] px-4 py-2 text-xs"
              >
                {sourceLabel(source)}
              </span>
            ))}
          </div>
        </section>
      </div>

      <section className="mb-8 rounded-xl border border-[#E5DCD0] bg-white p-8">
        <h2 className="font-serif text-2xl">
          Interaction timeline
        </h2>

        <p className="mb-8 mt-2 text-sm text-[#89735E]">
          Customer activity across all connected channels.
        </p>

        <div className="ml-2 border-l-2 border-[#E5DCD0]">
          {interactions.map((interaction) => (
            <div
              key={interaction.interaction_id}
              className="relative mb-6 pl-7"
            >
              <div className="absolute -left-[7px] top-5 h-3 w-3 rounded-full bg-[#A18B73]" />

              <div className="rounded-lg bg-[#F8F5EF] p-5">
                <div className="flex flex-wrap justify-between gap-3">
                  <div>
                    <p className="font-medium capitalize">
                      {interaction.type}
                    </p>
                    <p className="mt-1 text-xs text-[#89735E]">
                      {formatDate(interaction.occurred_at)}
                      {" · "}
                      {sourceLabel(interaction.source_name)}
                    </p>
                  </div>

                  {interaction.amount_eur !== null && (
                    <p className="font-serif text-xl">
                      €{Number(interaction.amount_eur).toFixed(2)}
                    </p>
                  )}
                </div>

                <p className="mt-4 text-sm">
                  {interaction.handbag_model || "No product specified"}
                </p>

                <p className="mt-1 text-xs text-[#89735E]">
                  {[
                    interaction.colour,
                    interaction.size,
                    interaction.channel,
                  ].filter(Boolean).join(" · ")}
                </p>

                <p className="mt-3 text-xs text-[#89735E]">
                  Event: {interaction.source_event_id}
                </p>
              </div>
            </div>
          ))}
        </div>

        {interactions.length === 0 && (
          <p className="text-sm text-[#89735E]">
            No interactions recorded.
          </p>
        )}
      </section>

      <section className="rounded-xl border border-[#E5DCD0] bg-white p-8">
        <h2 className="font-serif text-2xl">
          Sources resolved into this contact
        </h2>

        <p className="mb-6 mt-2 text-sm text-[#89735E]">
          Identity resolution and source traceability.
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F1EBE2]">
              <tr>
                <th className="p-4">Source</th>
                <th className="p-4">Original row ID</th>
                <th className="p-4">Match method</th>
                <th className="p-4">Match score</th>
              </tr>
            </thead>

            <tbody>
              {links.map((link) => (
                <tr
                  key={link.link_id}
                  className="border-b border-[#EEE8DF]"
                >
                  <td className="p-4">
                    {sourceLabel(link.source_name)}
                  </td>
                  <td className="p-4">
                    {link.source_row_id}
                  </td>
                  <td className="p-4">
                    {link.match_method.replace(/_/g, " ")}
                  </td>
                  <td className="p-4">
                    {link.match_score ?? "Not available"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-6 rounded-lg bg-[#F8F5EF] p-5">
          <h3 className="mb-3 font-medium">
            Identity resolution principles
          </h3>

          <p className="text-sm leading-relaxed text-[#695646]">
            Exact email and phone matching connect
            records to a unified CRM identifier.
            Conflicting identifiers are flagged for
            review. Name and city similarities alone
            do not justify automatic merging.
            Every original source record remains traceable.
          </p>
        </div>
      </section>

      <p className="mt-8 text-xs text-[#89735E]">
        TORIA CRM · Academic project · Synthetic data only
      </p>
    </div>
  );
}

export default function ContactPage(props: Props) {
  return (
    <Suspense fallback={<p>Loading customer profile...</p>}>
      <ContactDetail {...props} />
    </Suspense>
  );
}
