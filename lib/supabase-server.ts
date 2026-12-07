import "server-only";

export async function supabaseRead<T>(
  table: string,
  query: string = ""
): Promise<T[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;

  if (!url || !key) {
    throw new Error("Missing Supabase configuration");
  }

  const response = await fetch(
    `${url}/rest/v1/${table}?${query}`,
    {
      method: "GET",
      headers: {
        apikey: key,
        Accept: "application/json",
      },
      cache: "no-store",
    }
  );

  if (!response.ok) {
    throw new Error(`Unable to load ${table}`);
  }

  return (await response.json()) as T[];
}
