import Link from "next/link";
import { Suspense } from "react";
import { supabaseRead } from "../lib/supabase-server";

async function Overview() {
  const [contacts, interactions, links, reviews] =
    await Promise.all([
      supabaseRead("contact", "select=contact_id"),
      supabaseRead("interaction", "select=interaction_id"),
      supabaseRead<{ source_name: string }>(
        "contact_source_link", "select=source_name"
      ),
      supabaseRead("identity_review", "select=review_id"),
    ]);

  const metrics = [
    { label: "Total contacts", value: contacts.length,
      description: "Unified customer profiles" },
    { label: "Interactions", value: interactions.length,
      description: "Purchases and enquiries" },
    { label: "Source records", value: links.length,
      description: "Connected original records" },
    { label: "Review cases", value: reviews.length,
      description: "Identity resolution reviews" },
  ];

  const sources = [
    { name: "Online orders", key: "source_online_orders" },
    { name: "Pop-up sales", key: "source_popup_sales" },
    { name: "Social leads", key: "source_social_leads" },
  ];

  return (
    <div className="mx-auto max-w-7xl">
      <p className="mb-8 text-xs tracking-widest text-[#89735E]">
        TORIA / OVERVIEW
      </p>

      <div className="mb-10">
        <p className="mb-3 text-xs tracking-[0.3em] text-[#89735E]">
          CUSTOMER INTELLIGENCE
        </p>
        <h1 className="font-serif text-5xl">
          Customer overview
        </h1>
        <p className="mt-4 text-sm text-[#89735E]">
          Your customers. One single source of truth.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <div
            key={metric.label}
            className="rounded-xl border border-[#E5DCD0] bg-white p-6"
          >
            <p className="text-sm text-[#89735E]">
              {metric.label}
            </p>
            <p className="my-4 font-serif text-5xl">
              {metric.value}
            </p>
            <p className="text-xs text-[#89735E]">
              {metric.description}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-8 rounded-xl border border-[#E5DCD0] bg-white p-8">
        <h2 className="font-serif text-2xl">
          Connected sources
        </h2>
        <p className="mb-8 mt-2 text-sm text-[#89735E]">
          Three channels, one unified customer database.
        </p>

        {sources.map((source) => {
          const count = links.filter(
            (link) => link.source_name === source.key
          ).length;

          const percentage = links.length
            ? (count / links.length) * 100
            : 0;

          return (
            <div key={source.key} className="mb-7">
              <div className="mb-2 flex justify-between text-sm">
                <span>{source.name}</span>
                <span>{count} records</span>
              </div>
              <div className="h-3 rounded-full bg-[#F1EBE2]">
                <div
                  className="h-3 rounded-full bg-[#A18B73]"
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-8 rounded-xl bg-[#3C3028] p-8 text-white">
        <p className="text-xs tracking-widest text-[#D8C9B6]">
          CUSTOMER RELATIONSHIPS
        </p>
        <h2 className="my-4 font-serif text-3xl">
          Every customer has a story.
        </h2>
        <p className="mb-6 text-sm text-[#D8C9B6]">
          Explore unified profiles and discover how
          customers interact with TORIA.
        </p>
        <Link
          href="/contacts"
          className="inline-block rounded-lg bg-[#F1EBE2] px-6 py-3 text-sm text-[#3C3028]"
        >
          Explore contacts →
        </Link>
      </div>

      <p className="mt-8 text-xs text-[#89735E]">
        TORIA CRM · Academic project · Synthetic data only
      </p>
    </div>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<p>Loading customer overview...</p>}>
      <Overview />
    </Suspense>
  );
}
