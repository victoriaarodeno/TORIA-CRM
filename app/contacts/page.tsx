import Link from "next/link";
import { Suspense } from "react";
import { supabaseRead } from "../../lib/supabase-server";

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

type Props = {
  searchParams: Promise<{
    q?: string;
    page?: string;
  }>;
};

const PAGE_SIZE = 20;

async function ContactsList({ searchParams }: Props) {
  const params = await searchParams;
  const search = (params.q ?? "").trim().toLowerCase();

  const contacts = await supabaseRead<Contact>(
    "contact",
    "select=contact_id,first_name,last_name,email_norm,phone_norm,city,lifecycle_stage,consent_email,consent_whatsapp&order=contact_id.asc"
  );

  const filtered = contacts.filter((contact) => {
    const values = [
      contact.first_name,
      contact.last_name,
      `${contact.first_name ?? ""} ${contact.last_name ?? ""}`,
      contact.email_norm,
      contact.phone_norm,
      contact.city,
    ];

    return values.some((value) =>
      String(value ?? "").toLowerCase().includes(search)
    );
  });

  const totalPages = Math.max(
    1,
    Math.ceil(filtered.length / PAGE_SIZE)
  );

  const page = Math.min(
    totalPages,
    Math.max(1, Math.floor(Number(params.page) || 1))
  );

  const start = (page - 1) * PAGE_SIZE;
  const visible = filtered.slice(start, start + PAGE_SIZE);

  function pageUrl(number: number) {
    return `/contacts?q=${encodeURIComponent(search)}&page=${number}`;
  }

  return (
    <div className="mx-auto max-w-7xl">
      <p className="mb-8 text-xs tracking-widest text-[#89735E]">
        TORIA / CONTACTS
      </p>

      <p className="mb-3 text-xs tracking-[0.3em] text-[#89735E]">
        CUSTOMER DATABASE
      </p>

      <h1 className="font-serif text-5xl">
        Contacts
      </h1>

      <p className="mb-8 mt-4 text-sm text-[#89735E]">
        Explore your unified customer database.
      </p>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <p className="font-serif text-2xl">
          {filtered.length} contacts
        </p>

        <form action="/contacts" method="GET"
          className="flex flex-wrap gap-2">
          <input
            name="q"
            defaultValue={params.q ?? ""}
            placeholder="Search name, email or phone..."
            className="w-72 rounded-lg border border-[#E5DCD0] bg-white px-4 py-3 text-sm text-[#3C3028]"
          />

          <button
            type="submit"
            className="rounded-lg bg-[#3C3028] px-5 py-3 text-sm text-white"
          >
            Search
          </button>

          {search && (
            <Link
              href="/contacts"
              className="rounded-lg border border-[#E5DCD0] px-4 py-3 text-sm"
            >
              Clear
            </Link>
          )}
        </form>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#E5DCD0] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F1EBE2] text-[#695646]">
              <tr>
                <th className="p-4">Customer</th>
                <th className="p-4">Email</th>
                <th className="p-4">Lifecycle</th>
                <th className="p-4">Email consent</th>
                <th className="p-4">WhatsApp consent</th>
                <th className="p-4">Profile</th>
              </tr>
            </thead>

            <tbody>
              {visible.map((contact) => {
                const name = [
                  contact.first_name,
                  contact.last_name,
                ].filter(Boolean).join(" ");

                const initials = name
                  .split(" ")
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((part) => part[0])
                  .join("");

                return (
                  <tr
                    key={contact.contact_id}
                    className="border-t border-[#EEE8DF] hover:bg-[#FCFAF7]"
                  >
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F1EBE2] font-serif text-[#695646]">
                          {initials || "?"}
                        </div>
                        <div>
                          <p className="font-medium">
                            {name || "Unknown name"}
                          </p>
                          <p className="mt-1 text-xs text-[#89735E]">
                            #{contact.contact_id}
                            {contact.city ? ` · ${contact.city}` : ""}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="p-4 text-xs text-[#695646]">
                      {contact.email_norm || "Not available"}
                    </td>

                    <td className="p-4">
                      <span className="rounded-full bg-[#F1EBE2] px-3 py-1 text-xs capitalize">
                        {contact.lifecycle_stage}
                      </span>
                    </td>

                    <td className="p-4">
                      <ConsentBadge value={contact.consent_email} />
                    </td>

                    <td className="p-4">
                      <ConsentBadge value={contact.consent_whatsapp} />
                    </td>

                    <td className="p-4">
                      <Link
                        href={`/contacts/${contact.contact_id}`}
                        className="whitespace-nowrap font-medium text-[#695646] hover:underline"
                      >
                        View →
                      </Link>
                    </td>
                  </tr>
                );
              })}

              {visible.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-12 text-center text-[#89735E]">
                    No contacts found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E5DCD0] p-5">
          <p className="text-xs text-[#89735E]">
            Showing {filtered.length ? start + 1 : 0}–
            {Math.min(start + PAGE_SIZE, filtered.length)}
            {" "}of {filtered.length} contacts
          </p>

          <div className="flex items-center gap-4 text-sm">
            {page > 1 && (
              <Link href={pageUrl(page - 1)}>
                ← Previous
              </Link>
            )}

            <span className="rounded-lg bg-[#F1EBE2] px-4 py-2">
              {page} / {totalPages}
            </span>

            {page < totalPages && (
              <Link href={pageUrl(page + 1)}>
                Next →
              </Link>
            )}
          </div>
        </div>
      </div>

      <p className="mt-8 text-xs text-[#89735E]">
        TORIA CRM · Synthetic customer data only
      </p>
    </div>
  );
}

function ConsentBadge({ value }: {
  value: boolean | null;
}) {
  return (
    <span className={`whitespace-nowrap rounded-full px-3 py-1 text-xs ${
      value === true
        ? "bg-[#E3EDE3] text-[#35643A]"
        : "bg-[#F1EBE2] text-[#695646]"
    }`}>
      {value === true ? "Granted" : "Not granted"}
    </span>
  );
}

export default function ContactsPage(props: Props) {
  return (
    <Suspense fallback={<p>Loading contacts...</p>}>
      <ContactsList {...props} />
    </Suspense>
  );
}
