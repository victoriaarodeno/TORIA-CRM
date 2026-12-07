import { NextResponse } from "next/server";
import { buildAudience, type Criteria } from "../../../../lib/segments";

function csvCell(value: unknown): string {
  let text = String(value ?? "");

  if (/^[\s]*[=+\-@\t\r\n]/.test(text)) {
    text = "'" + text;
  }

  return `"${text.replace(/"/g, '""')}"`;
}

export async function POST(request: Request) {
  try {
    const criteria: Criteria = await request.json();

    const audience = await buildAudience(criteria);

    const destinationHeader =
      criteria.channel === "email"
        ? "email"
        : "phone";

    const headers = [
      "first_name",
      destinationHeader,
    ];

    const rows = audience.map((contact) =>
      [
        csvCell(contact.first_name),
        csvCell(contact.destination),
      ].join(",")
    );

    const csv = [
      headers.join(","),
      ...rows,
    ].join("\r\n");

    const filename =
      `toria-${criteria.segment}-${criteria.channel}.csv`;

    return new Response("\uFEFF" + csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition":
          `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
        "X-Audience-Count": String(audience.length),
      },
    });
  } catch {
    return NextResponse.json(
      {
        status: "error",
        message: "Unable to export audience",
      },
      { status: 400 }
    );
  }
}
