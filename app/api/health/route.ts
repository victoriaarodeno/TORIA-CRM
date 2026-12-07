export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;

  const headers = {
    "Cache-Control": "no-store",
  };

  if (!url || !key) {
    return Response.json(
      { status: "error", database: "not configured" },
      { status: 500, headers }
    );
  }

  try {
    const response = await fetch(
      `${url}/rest/v1/contact?select=contact_id&limit=1`,
      {
        method: "HEAD",
        headers: { apikey: key },
        cache: "no-store",
      }
    );

    if (!response.ok) {
      return Response.json(
        { status: "error", database: "connection failed" },
        { status: 503, headers }
      );
    }

    return Response.json(
      { status: "ok", database: "connected" },
      { headers }
    );
  } catch {
    return Response.json(
      { status: "error", database: "unreachable" },
      { status: 503, headers }
    );
  }
}
