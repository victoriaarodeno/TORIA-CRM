"use client";

import { useEffect, useState } from "react";
import type { Criteria } from "../../lib/segments";

const defaultCriteria: Criteria = {
  segment: "reactivation",
  channel: "email",
  inactiveMonths: 9,
  minSpend: 0,
  source: "all",
};

const inputStyle =
  "mt-2 w-full rounded-lg border border-[#E5DCD0] bg-white px-4 py-3 text-sm text-[#3C3028]";

export default function SegmentsPage() {
  const [criteria, setCriteria] =
    useState<Criteria>(defaultCriteria);

  const [name, setName] =
    useState("Reactivation");

  const [count, setCount] =
    useState<number | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  function update<K extends keyof Criteria>(
    key: K,
    value: Criteria[K]
  ) {
    setLoading(true);
    setCount(null);
    setCriteria((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  function selectSegment(
    segment: Criteria["segment"]
  ) {
    setLoading(true);
    setCount(null);

    setCriteria((previous) => ({
      ...previous,
      segment,
      inactiveMonths: 9,
      minSpend: 0,
      source: "all",
    }));

    setName(
      segment === "reactivation"
        ? "Reactivation"
        : "Prospect conversion"
    );
  }

  useEffect(() => {
    const controller = new AbortController();

    const timeout = setTimeout(async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          "/api/segments/preview",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(criteria),
            signal: controller.signal,
          }
        );

        const result = await response.json();

        if (!response.ok || result.status !== "ok") {
          throw new Error("Unable to calculate audience");
        }

        if (!controller.signal.aborted) {
          setCount(result.count);
        }
      } catch {
        if (!controller.signal.aborted) {
          setError("Unable to calculate audience.");
          setCount(null);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 350);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [criteria]);

  return (
    <div className="mx-auto max-w-7xl">
      <p className="mb-8 text-xs tracking-widest text-[#89735E]">
        TORIA / SEGMENTS
      </p>

      <p className="mb-3 text-xs tracking-[0.3em] text-[#89735E]">
        MARKETING ACTIVATION
      </p>

      <h1 className="font-serif text-5xl">
        Audience builder
      </h1>

      <p className="mb-8 mt-4 text-sm text-[#89735E]">
        Turn customer intelligence into marketing actions.
      </p>

      <div className="mb-8 grid gap-5 md:grid-cols-2">
        <button
          type="button"
          onClick={() => selectSegment("reactivation")}
          className={`rounded-xl border p-6 text-left ${
            criteria.segment === "reactivation"
              ? "border-[#A18B73] bg-[#F1EBE2]"
              : "border-[#E5DCD0] bg-white"
          }`}
        >
          <p className="mb-3 text-xs tracking-widest text-[#89735E]">
            SEGMENT 01
          </p>

          <h2 className="font-serif text-2xl">
            Reactivation
          </h2>

          <p className="mt-3 text-sm text-[#695646]">
            Recover customers who have not interacted
            with TORIA recently.
          </p>
        </button>

        <button
          type="button"
          onClick={() => selectSegment("conversion")}
          className={`rounded-xl border p-6 text-left ${
            criteria.segment === "conversion"
              ? "border-[#A18B73] bg-[#F1EBE2]"
              : "border-[#E5DCD0] bg-white"
          }`}
        >
          <p className="mb-3 text-xs tracking-widest text-[#89735E]">
            SEGMENT 02
          </p>

          <h2 className="font-serif text-2xl">
            Prospect conversion
          </h2>

          <p className="mt-3 text-sm text-[#695646]">
            Encourage interested prospects to make
            their first purchase.
          </p>
        </button>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-3">
        <section className="rounded-xl border border-[#E5DCD0] bg-white p-8 lg:col-span-2">
          <h2 className="font-serif text-2xl">
            Segment criteria
          </h2>

          <p className="mb-7 mt-2 text-sm text-[#89735E]">
            Combine conditions to define your audience.
          </p>

          <div className="space-y-6">
            <label className="block text-sm">
              Segment name
              <input
                className={inputStyle}
                value={name}
                onChange={(event) =>
                  setName(event.target.value)
                }
              />
            </label>

            <label className="block text-sm">
              Marketing channel

              <select
                className={inputStyle}
                value={criteria.channel}
                onChange={(event) =>
                  update(
                    "channel",
                    event.target.value as Criteria["channel"]
                  )
                }
              >
                <option value="email">Email</option>
                <option value="whatsapp">WhatsApp</option>
              </select>
            </label>

            {criteria.segment === "reactivation" ? (
              <>
                <label className="block text-sm">
                  Months without interaction

                  <select
                    className={inputStyle}
                    value={criteria.inactiveMonths}
                    onChange={(event) =>
                      update(
                        "inactiveMonths",
                        Number(event.target.value)
                      )
                    }
                  >
                    <option value={3}>3 months</option>
                    <option value={6}>6 months</option>
                    <option value={9}>9 months</option>
                    <option value={12}>12 months</option>
                    <option value={24}>24 months</option>
                  </select>
                </label>

                <label className="block text-sm">
                  Minimum total spend (€)

                  <input
                    type="number"
                    min="0"
                    step="10"
                    className={inputStyle}
                    value={criteria.minSpend}
                    onChange={(event) =>
                      update(
                        "minSpend",
                        Math.max(0, Number(event.target.value))
                      )
                    }
                  />
                </label>
              </>
            ) : (
              <div className="rounded-lg bg-[#F8F5EF] p-4 text-sm">
                <p className="font-medium">
                  Purchase history
                </p>
                <p className="mt-2 text-[#695646]">
                  Prospects with no previous purchases.
                </p>
              </div>
            )}

            <label className="block text-sm">
              Connected source

              <select
                className={inputStyle}
                value={criteria.source}
                onChange={(event) =>
                  update("source", event.target.value)
                }
              >
                <option value="all">
                  All sources
                </option>

                <option value="source_online_orders">
                  Online store
                </option>

                <option value="source_popup_sales">
                  Pop-up store
                </option>

                <option value="source_social_leads">
                  Social media
                </option>
              </select>
            </label>

            <div className="rounded-lg bg-[#E3EDE3] p-5">
              <p className="font-medium text-[#35643A]">
                Mandatory consent protection
              </p>

              <p className="mt-2 text-xs leading-relaxed text-[#35643A]">
                Only contacts with explicit consent and
                a valid destination for the selected
                channel can enter this audience.
                This protection cannot be disabled.
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-5">
          <div className="rounded-xl bg-[#3C3028] p-7 text-white">
            <p className="text-xs tracking-widest text-[#D8C9B6]">
              MATCHING AUDIENCE
            </p>

            <p
              aria-live="polite"
              className="my-5 font-serif text-6xl"
            >
              {loading ? "..." : count ?? "—"}
            </p>

            <p className="text-sm text-[#D8C9B6]">
              Eligible contacts
            </p>

            <div className="my-5 border-t border-[#695646]" />

            <p className="text-xs leading-relaxed text-[#D8C9B6]">
              Calculated from live CRM data.
              The audience updates when the criteria change.
            </p>
          </div>

          {error && (
            <p role="alert" className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            disabled
            className="w-full cursor-not-allowed rounded-lg bg-[#A18B73] px-5 py-4 text-sm text-white opacity-60"
          >
            Save segment
          </button>

          <button
            disabled
            className="w-full cursor-not-allowed rounded-lg border border-[#A18B73] px-5 py-4 text-sm opacity-60"
          >
            Export CSV
          </button>

          <p className="text-xs text-[#89735E]">
            Saving and CSV export will be enabled
            in the next implementation step.
          </p>
        </section>
      </div>

      <div className="mt-8 rounded-xl border border-[#E5DCD0] bg-white p-6">
        <h2 className="font-serif text-xl">
          From data to action
        </h2>

        <p className="mt-3 text-sm leading-relaxed text-[#695646]">
          A segment is a dynamic definition, not a static
          list of customers. Its audience changes as new
          interactions, purchases and consent records
          enter the CRM.
        </p>
      </div>

      <p className="mt-8 text-xs text-[#89735E]">
        TORIA CRM · Academic project · Synthetic data only
      </p>
    </div>
  );
}
