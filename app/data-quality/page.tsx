import { Suspense } from "react";
import { supabaseRead } from "../../lib/supabase-server";

type QualityMetrics = {
  total_contacts: number;
  usable_email: number;
  contacts_with_consent: number;
  total_source_rows: number;
  duplicates_merged: number;
  unresolved_source_rows: number;
  inactive_24_months: number;
  unreachable_contacts: number;
  pending_identity_reviews: number;
};

type Metric = {
  number: string;
  title: string;
  value: number;
  total: number;
  denominator: string;
  description: string;
  insight: string;
  color: string;
};

function MetricCard({ metric }: { metric: Metric }) {
  const percentage =
    metric.total > 0
      ? (metric.value / metric.total) * 100
      : 0;

  return (
    <article className="rounded-xl border border-[#E5DCD0] bg-white p-7">
      <p className="text-xs tracking-[0.2em] text-[#89735E]">
        INDICATOR {metric.number}
      </p>

      <h2 className="mt-4 font-serif text-2xl text-[#3C3028]">
        {metric.title}
      </h2>

      <div className="mt-6 flex items-end justify-between gap-3">
        <p className="font-serif text-5xl text-[#3C3028]">
          {metric.value.toLocaleString("en-GB")}
        </p>

        <p
          className="text-xl font-medium"
          style={{ color: metric.color }}
        >
          {metric.total > 0
            ? `${percentage.toFixed(1)}%`
            : "N/A"}
        </p>
      </div>

      <div className="mt-5 h-2 overflow-hidden rounded-full bg-[#F1EBE2]">
        <div
          className="h-full rounded-full"
          style={{
            width: `${Math.min(100, Math.max(0, percentage))}%`,
            backgroundColor: metric.color,
          }}
        />
      </div>

      <p className="mt-3 text-xs text-[#89735E]">
        {metric.value} of {metric.total} {metric.denominator}
      </p>

      <p className="mt-6 text-sm leading-relaxed text-[#695646]">
        {metric.description}
      </p>

      <div className="mt-5 rounded-lg bg-[#F8F5EF] p-4">
        <p className="text-xs font-medium tracking-wider text-[#89735E]">
          MARKETING IMPLICATION
        </p>

        <p className="mt-2 text-sm leading-relaxed text-[#3C3028]">
          {metric.insight}
        </p>
      </div>
    </article>
  );
}

async function QualityDashboard() {
  let data: QualityMetrics;

  try {
    const rows = await supabaseRead<QualityMetrics>(
      "data_quality_metrics",
      "select=*"
    );

    if (!rows.length) {
      throw new Error("No quality metrics available");
    }

    data = rows[0];
  } catch {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-8">
        <h2 className="font-serif text-2xl text-red-800">
          Unable to load data quality metrics
        </h2>

        <p className="mt-3 text-sm text-red-700">
          Please refresh the page. The connection to the
          Supabase data quality view could not be completed.
        </p>
      </div>
    );
  }

  const metrics: Metric[] = [
    {
      number: "01",
      title: "Usable email",
      value: data.usable_email,
      total: data.total_contacts,
      denominator: "contacts",
      description:
        "Contacts with a syntactically valid normalised email address.",
      insight:
        "This defines the potential email audience before applying mandatory consent restrictions.",
      color: "#56856B",
    },
    {
      number: "02",
      title: "Marketing consent",
      value: data.contacts_with_consent,
      total: data.total_contacts,
      denominator: "contacts",
      description:
        "Contacts with explicit marketing consent for email, WhatsApp or both.",
      insight:
        "Marketing activation must respect consent and validate the selected communication channel.",
      color: "#56856B",
    },
    {
      number: "03",
      title: "Duplicates merged",
      value: data.duplicates_merged,
      total: data.total_source_rows,
      denominator: "source rows",
      description:
        "Additional linked source records consolidated into existing customer identities.",
      insight:
        "Identity resolution reduces fragmented customer records and creates a unified customer view.",
      color: "#A18B73",
    },
    {
      number: "04",
      title: "Unresolved source rows",
      value: data.unresolved_source_rows,
      total: data.total_source_rows,
      denominator: "source rows",
      description:
        "Original source records that have not been linked to a consolidated contact.",
      insight:
        "Unlinked records require further investigation. Pending identity conflicts are monitored separately.",
      color:
        data.unresolved_source_rows === 0
          ? "#56856B"
          : "#C28D46",
    },
    {
      number: "05",
      title: "Inactive for 24 months",
      value: data.inactive_24_months,
      total: data.total_contacts,
      denominator: "contacts",
      description:
        "Contacts without a recorded interaction during the last 24 months, including contacts with no recorded interactions.",
      insight:
        "Long-term inactivity indicates a stale database and potential opportunities for consent-based reactivation.",
      color: "#C28D46",
    },
    {
      number: "06",
      title: "Unreachable contacts",
      value: data.unreachable_contacts,
      total: data.total_contacts,
      denominator: "contacts",
      description:
        "Contacts without any valid communication channel combined with the required marketing consent.",
      insight:
        "These contacts cannot currently enter a marketing audience. Consent and contact information must not be invented.",
      color: "#B57460",
    },
  ];

  const reachable =
    data.total_contacts - data.unreachable_contacts;

  const reachablePercentage =
    data.total_contacts > 0
      ? (reachable / data.total_contacts) * 100
      : 0;

  return (
    <>
      <div className="mb-8 grid gap-5 md:grid-cols-3">
        <div className="rounded-xl bg-[#3C3028] p-7 text-white">
          <p className="text-xs tracking-widest text-[#D8C9B6]">
            CONSOLIDATED CONTACTS
          </p>

          <p className="my-4 font-serif text-5xl">
            {data.total_contacts}
          </p>

          <p className="text-xs text-[#D8C9B6]">
            Unified customer database
          </p>
        </div>

        <div className="rounded-xl bg-[#3C3028] p-7 text-white">
          <p className="text-xs tracking-widest text-[#D8C9B6]">
            ORIGINAL SOURCE ROWS
          </p>

          <p className="my-4 font-serif text-5xl">
            {data.total_source_rows}
          </p>

          <p className="text-xs text-[#D8C9B6]">
            Online, pop-up and social sources
          </p>
        </div>

        <div className="rounded-xl bg-[#A18B73] p-7 text-white">
          <p className="text-xs tracking-widest">
            REACHABLE CONTACTS
          </p>

          <p className="my-4 font-serif text-5xl">
            {reachable}
          </p>

          <p className="text-xs">
            {data.total_contacts > 0
              ? `${reachablePercentage.toFixed(1)}% of the customer database`
              : "No contacts available"}
          </p>
        </div>
      </div>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-serif text-3xl text-[#3C3028]">
          Quality indicators
        </h2>

        <span className="rounded-full bg-[#E3EDE3] px-4 py-2 text-xs font-medium text-[#35643A]">
          Live database metrics
        </span>
      </div>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {metrics.map((metric) => (
          <MetricCard
            key={metric.number}
            metric={metric}
          />
        ))}
      </div>

      <section className="mt-8 rounded-xl border border-[#E5DCD0] bg-[#F1EBE2] p-7">
        <div className="flex flex-wrap items-center justify-between gap-5">
          <div className="max-w-3xl">
            <p className="text-xs tracking-widest text-[#89735E]">
              IDENTITY GOVERNANCE
            </p>

            <h2 className="mt-3 font-serif text-2xl text-[#3C3028]">
              Pending identity reviews
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-[#695646]">
              Identity conflicts that require manual review.
              A linked source record may still have an
              unresolved identity conflict. These cases are
              therefore monitored separately from unlinked
              source records.
            </p>
          </div>

          <div>
            <p className="font-serif text-5xl text-[#3C3028]">
              {data.pending_identity_reviews}
            </p>

            <p className="mt-2 text-xs text-[#89735E]">
              Pending cases
            </p>
          </div>
        </div>
      </section>

      <section className="mt-8 rounded-xl border border-[#E5DCD0] bg-white p-7">
        <h2 className="font-serif text-2xl text-[#3C3028]">
          From data quality to marketing decisions
        </h2>

        <p className="mt-4 text-sm leading-relaxed text-[#695646]">
          TORIA CRM measures not only the size of its
          customer database, but also its reliability and
          marketing potential. Every marketing audience
          depends on accurate identity resolution, usable
          contact information and valid consent.
        </p>

        <p className="mt-4 text-sm leading-relaxed text-[#695646]">
          All six quality indicators are calculated directly
          from the Supabase database. Contact-based metrics
          use consolidated contacts as their denominator,
          while identity resolution metrics use original
          source rows.
        </p>

        <p className="mt-4 text-xs text-[#89735E]">
          SQL source: supabase/data_quality.sql
        </p>
      </section>
    </>
  );
}

export default function DataQualityPage() {
  return (
    <div className="mx-auto max-w-7xl">
      <p className="mb-8 text-xs tracking-widest text-[#89735E]">
        TORIA / DATA QUALITY
      </p>

      <p className="mb-3 text-xs tracking-[0.3em] text-[#89735E]">
        DATA INTELLIGENCE
      </p>

      <h1 className="font-serif text-5xl text-[#3C3028]">
        Data quality
      </h1>

      <p className="mb-8 mt-4 text-sm text-[#89735E]">
        Understand the reliability and marketing potential
        of your customer database.
      </p>

      <Suspense
        fallback={
          <div className="rounded-xl border border-[#E5DCD0] bg-white p-8">
            <p className="text-sm text-[#89735E]">
              Loading live data quality metrics...
            </p>
          </div>
        }
      >
        <QualityDashboard />
      </Suspense>

      <p className="mt-8 text-xs text-[#89735E]">
        TORIA CRM · Academic project · Synthetic data only
      </p>
    </div>
  );
}
