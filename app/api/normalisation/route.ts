import { NextResponse } from "next/server";
import { ingestData } from "../../../lib/ingest";

export async function GET() {
  try {
    const result = await ingestData();

    return NextResponse.json({
      status: "ok",
      total_records: result.total_records,
      summary: result.summary,
    });
  } catch {
    return NextResponse.json(
      {
        status: "error",
        message: "Normalisation failed",
      },
      { status: 500 }
    );
  }
}
