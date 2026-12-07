import { prepareIdentityData } from "./persist-identity";

export async function saveIdentityData() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;

  if (!url || !key) {
    throw new Error("Missing Supabase configuration");
  }

  const data = await prepareIdentityData();

  const response = await fetch(
    `${url}/rest/v1/rpc/save_identity_data`,
    {
      method: "POST",
      headers: {
        apikey: key,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        payload: {
          contacts: data.contacts,
          links: data.links,
          interactions: data.interactions,
          consents: data.consents,
          reviews: data.reviews,
        },
      }),
      cache: "no-store",
    }
  );

  if (!response.ok) {
    throw new Error("Database persistence failed");
  }

  return await response.json();
}
