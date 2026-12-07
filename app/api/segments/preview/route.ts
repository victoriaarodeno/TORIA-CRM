import { NextResponse } from "next/server";
import { buildAudience, type Criteria } from "../../../../lib/segments";

export async function POST(request: Request) {
  try {
    const criteria: Criteria = await request.json();

    const audience = await buildAudience(criteria);

    return NextResponse.json({
      status: "ok",
      count: audience.length,
    });
  } catch {
    return NextResponse.json(
      {
        status: "error",
        message: "Unable to calculate audience",
      },
      { status: 400 }
    );
  }
}
