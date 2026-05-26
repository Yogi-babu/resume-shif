import { NextResponse } from "next/server";
import type { TailorRequest } from "@/lib/api-types";
import { mockTailor } from "@/lib/mock-orchestrator";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as TailorRequest;
    if (!body.runId) {
      return NextResponse.json(
        { error: "runId is required", code: "VALIDATION_ERROR" },
        { status: 400 },
      );
    }

    const result = await mockTailor(body.runId);
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Tailor failed";
    const status = message.includes("not found") ? 404 : 500;
    return NextResponse.json(
      { error: message, code: "TAILOR_FAILED" },
      { status },
    );
  }
}
