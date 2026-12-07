"use client";

import { useEffect, useState } from "react";
import type { Criteria } from "../../lib/segments";

type SavedSegment = {
  segment_id: number;
  segment_name: string;
  description: string;
  criteria: Criteria;
  target_channel: string;
};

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

  const [name, setName] = useState("Reactivation");
  const [count, setCount] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [savedSegments, setSavedSegments] =
    useState<SavedSegment[]>([]);

  const [savedError, setSavedError] = useState("");

  async function loadSavedSegments() {
    try {
      const response = await fetch("/api/segments", {
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || result.status !== "ok") {
        throw new Error("Unable to load saved segments");
      }

      setSavedSegments(result.segments);
      setSavedError("");
    } catch {
      setSavedError("Unable to load saved segments.");
    }
  }

  useEffect(() => {
    void loadSavedSegments();
  }, []);

  function update<K extends keyof Criteria>(
    key: K,
    value: Criteria[K]
  ) {
    setLoading(true);
    setCount(null);
    setMessage("");

    setCriteria((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  function selectSegment(segment: Criteria["segment"]) {
    setLoading(true);
    setCount(null);
    setMessage("");

    setCriteria({
      ...defaultCriteria,
      segment,
      channel:
        segment === "conversion"
          ? "whatsapp"
          : "email",
    });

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

  async function saveSegment() {
    if (
      !name.trim() ||
      loading ||
      count === null ||
      saving ||
      exporting
    ) return;

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch("/api/segments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name, criteria }),
      });

      const result = await response.json();

      if (!response.ok || result.status !== "ok") {
        throw new Error("Unable to save segment");
      }

      setMessage("Segment saved successfully.");
      await loadSavedSegments();
    } catch {
      setError("Unable to save segment.");
    } finally {
      setSaving(false);
    }
  }

  async function exportSegment() {
    if (
      loading ||
      count === null ||
      exporting ||
      saving
    ) return;

    setExporting(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        "/api/segments/export",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(criteria),
        }
      );

      if (!response.ok) {
        throw new Error("Unable to export audience");
      }

      const countHeader = response.headers.get(
        "X-Audience-Count"
      );

      if (countHeader === null) {
        throw new Error("Missing audience count");
      }

      const exportedCount = Number(countHeader);

      if (
        !Number.isInteger(exportedCount) ||
        exportedCount < 0
      ) {
        throw new Error("Invalid audience count");
      }

      if (exportedCount !== count) {
        setLoading(true);
        setCount(null);
        setCriteria((previous) => ({ ...previous }));

        setMessage(
          "Audience changed. Please export again after recalculation."
        );

        return;
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);

      const link = document.createElement("a");

      link.href = url;
      link.download =
        `toria-${criteria.segment}-${criteria.channel}.csv`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(
        () => URL.revokeObjectURL(url),
        1000
      );

      setMessage(
        `CSV download started. ${exportedCount} contacts.`
      );
    } catch {
      setError("Unable to export audience.");
    } finally {
      setExporting(false);
    }
  }

  function openSegment(segment: SavedSegment) {
    setName(segment.segment_name);
    setLoading(true);
    setCount(null);
    setCriteria({ ...segment.criteria });
    setMessage(
      "Saved segment opened. Recalculating audience."
    );

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  const busy = saving || exporting;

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
        {[
          {
            key: "reactivation" as const,
            number: "01",
            title: "Reactivation",
            description:
              "Recover contacts who have not interacted with TORIA recently.",
          },
          {
            key: "conversion" as const,
            number: "02",
            title: "Prospect conversion",
            description:
              "Encourage interested prospects to make their first purchase.",
          },
        ].map((segment) => (
          <button
            key={segment.key}
            type="button"
            disabled={busy}
            onClick={() => selectSegment(segment.key)}
            className={`rounded-xl border p-6 text-left disabled:opacity-60 ${
              criteria.segment === segment.key
                ? "border-[#A18B73] bg-[#F1EBE2]"
                : "border-[#E5DCD0] bg-white"
            }`}
          >
            <p className="mb-3 text-xs tracking-widest text-[#89735E]">
              SEGMENT {segment.number}
            </p>

            <h2 className="font-serif text-2xl">
              {segment.title}
            </h2>

            <p className="mt-3 text-sm text-[#695646]">
              {segment.description}
            </p>
          </button>
        ))}
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-3">
        <section className="rounded-xl border border-[#E5DCD0] bg-white p-8 lg:col-span-2">
          <h2 className="font-serif text-2xl">
            Segment criteria
          </h2>

          <p className="mb-7 mt-2 text-sm text-[#89735E]">
            Combine conditions to define your audience.
          </p>

          <fieldset
            disabled={busy}
            className="space-y-6 disabled:opacity-70"
          >
            <label className="block text-sm">
              Segment name

              <input
                className={inputStyle}
                maxLength={100}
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
                <option value="email">
                  Email
                </option>

                <option value="whatsapp">
                  WhatsApp
                </option>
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
                    {[3, 6, 9, 12, 24].map((months) => (
                      <option key={months} value={months}>
                        {months} months
                      </option>
                    ))}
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
                        Math.max(
                          0,
                          Number(event.target.value)
                        )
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
          </fieldset>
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
            <p
              role="alert"
              className="rounded-lg bg-red-50 p-4 text-sm text-red-700"
            >
              {error}
            </p>
          )}

          {message && (
            <p
              role="status"
              className="rounded-lg bg-[#E3EDE3] p-4 text-sm text-[#35643A]"
            >
              {message}
            </p>
          )}

          <button
            type="button"
            onClick={saveSegment}
            disabled={
              busy ||
              loading ||
              count === null ||
              !name.trim()
            }
            className="w-full rounded-lg bg-[#3C3028] px-5 py-4 text-sm text-white disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save segment"}
          </button>

          <button
            type="button"
            onClick={exportSegment}
            disabled={
              busy ||
              loading ||
              count === null
            }
            className="w-full rounded-lg border border-[#A18B73] px-5 py-4 text-sm hover:bg-[#F1EBE2] disabled:opacity-50"
          >
            {exporting ? "Exporting..." : "Export CSV"}
          </button>

          <p className="text-xs leading-relaxed text-[#89735E]">
            Segment definitions are stored in Supabase.
            CSV exports include only eligible contacts
            with valid marketing consent.
          </p>
        </section>
      </div>

      <section className="mt-8 rounded-xl border border-[#E5DCD0] bg-white p-8">
        <h2 className="font-serif text-2xl">
          Saved segments
        </h2>

        <p className="mb-6 mt-2 text-sm text-[#89735E]">
          Open a saved definition to recalculate its audience.
        </p>

        {savedError && (
          <p className="text-sm text-red-700">
            {savedError}
          </p>
        )}

        {!savedSegments.length && !savedError && (
          <p className="rounded-lg bg-[#F8F5EF] p-5 text-sm text-[#89735E]">
            No saved segments yet.
          </p>
        )}

        <div className="space-y-4">
          {savedSegments.map((segment) => (
            <div
              key={segment.segment_id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[#E5DCD0] p-5"
            >
              <div>
                <h3 className="font-serif text-xl">
                  {segment.segment_name}
                </h3>

                <p className="mt-2 text-xs text-[#89735E]">
                  {segment.description}
                </p>

                <p className="mt-2 text-xs text-[#695646]">
                  Channel:{" "}
                  {segment.target_channel === "whatsapp"
                    ? "WhatsApp"
                    : "Email"}
                  {" · "}
                  {segment.criteria.segment === "reactivation"
                    ? `${segment.criteria.inactiveMonths} months inactive`
                    : "No previous purchases"}
                </p>
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={() => openSegment(segment)}
                className="rounded-lg bg-[#F1EBE2] px-5 py-3 text-sm disabled:opacity-50"
              >
                Open →
              </button>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-8 rounded-xl border border-[#E5DCD0] bg-white p-6">
        <h2 className="font-serif text-xl">
          From data to action
        </h2>

        <p className="mt-3 text-sm leading-relaxed text-[#695646]">
          A segment is a dynamic definition, not a static
          list of customers. Its audience is recalculated
          using the latest interactions and consent
          information stored in the CRM.
        </p>
      </div>

      <p className="mt-8 text-xs text-[#89735E]">
        TORIA CRM · Academic project · Synthetic data only
      </p>
    </div>
  );
}
