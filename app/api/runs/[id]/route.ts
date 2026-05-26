import { NextResponse } from "next/server";
import { getServerRun } from "@/lib/server-run-store";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const serverRun = getServerRun(id);

  if (serverRun) {
    return NextResponse.json({ run: serverRun });
  }

  return NextResponse.json(
    {
      error:
        "Run not found on server. If you refreshed after analyze, use session data on the client.",
      code: "RUN_NOT_FOUND",
    },
    { status: 404 },
  );
}

/** Client-only helper note: GET cannot access sessionStorage; pages use run-session.ts */
