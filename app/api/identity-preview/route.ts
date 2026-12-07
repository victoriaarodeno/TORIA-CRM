import { NextResponse } from "next/server";
import { prepareIdentityData } from "../../../lib/persist-identity";

export async function GET() {
  try {
    const result = await prepareIdentityData();

    return NextResponse.json({
      status: "ok",
      ...result.summary,
    });
  } catch {
    return NextResponse.json(
      {
        status: "error",
        message: "Identity preparation failed",
      },
      { status: 500 }
    );
  }
}
