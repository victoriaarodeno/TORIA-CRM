import { NextResponse } from "next/server";
import { resolveIdentities } from "../../../lib/identity-resolution";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const result = await resolveIdentities();

    return NextResponse.json({
      status: "ok",
      total_source_records: result.total_source_records,
      total_contacts: result.total_contacts,
      total_links: result.total_links,
      merged_records: result.merged_records,
      review_cases: result.review_cases,
      counts: result.counts,
    });
  } catch {
    return NextResponse.json(
      {
        status: "error",
        message: "Identity resolution failed",
      },
      { status: 500 }
    );
  }
}
