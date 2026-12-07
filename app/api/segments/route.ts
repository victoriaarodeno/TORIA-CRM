import { NextResponse } from "next/server";
import { supabaseRead } from "../../../lib/supabase-server";
import { buildAudience, type Criteria } from "../../../lib/segments";

export async function GET() {
  try {
    const segments = await supabaseRead(
      "segment",
      "select=*&order=created_at.desc"
    );

    return NextResponse.json({
      status: "ok",
      segments,
    });
  } catch {
    return NextResponse.json(
      {
        status: "error",
        message: "Unable to load saved segments",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const name = String(body.name ?? "").trim();
    const criteria: Criteria = body.criteria;

    if (!name || name.length > 100 || !criteria) {
      return NextResponse.json(
        {
          status: "error",
          message: "Invalid segment definition",
        },
        { status: 400 }
      );
    }

    const audience = await buildAudience(criteria);

    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SECRET_KEY;

    if (!url || !key) {
      throw new Error("Missing database configuration");
    }

    const response = await fetch(
      `${url}/rest/v1/segment`,
      {
        method: "POST",
        headers: {
          apikey: key,
          "Content-Type": "application/json",
          Prefer: "return=representation",
        },
        body: JSON.stringify({
          segment_name: name,
          description:
            criteria.segment === "reactivation"
              ? "Reactivation of inactive contacts"
              : "Conversion of prospects without purchases",
          criteria: {
            segment: criteria.segment,
            channel: criteria.channel,
            inactiveMonths: criteria.inactiveMonths,
            minSpend: criteria.minSpend,
            source: criteria.source,
          },
          target_channel: criteria.channel,
        }),
        cache: "no-store",
      }
    );

    if (!response.ok) {
      throw new Error("Unable to save segment");
    }

    const saved = await response.json();

    return NextResponse.json({
      status: "ok",
      segment: saved[0],
      count: audience.length,
    });
  } catch {
    return NextResponse.json(
      {
        status: "error",
        message: "Unable to save segment",
      },
      { status: 400 }
    );
  }
}
