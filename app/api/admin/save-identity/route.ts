import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { saveIdentityData } from "../../../../lib/save-identity";

export async function POST(request: Request) {
  const token = process.env.CRM_ADMIN_TOKEN;
  const authorization =
    request.headers.get("authorization") ?? "";

  const expected = Buffer.from(`Bearer ${token}`);
  const supplied = Buffer.from(authorization);

  if (
    !token ||
    token.length < 32 ||
    expected.length !== supplied.length ||
    !timingSafeEqual(expected, supplied)
  ) {
    return NextResponse.json(
      { status: "unauthorized" },
      { status: 401 }
    );
  }

  try {
    const result = await saveIdentityData();

    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      {
        status: "error",
        message: "Database persistence failed",
      },
      { status: 500 }
    );
  }
}
