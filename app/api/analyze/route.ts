import { NextResponse } from "next/server";
import type { AnalyzeRequest } from "@/lib/api-types";
import { mockAnalyze, validateInputText } from "@/lib/mock-orchestrator";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as AnalyzeRequest;
    const validationError = validateInputText(
      body.resumeText ?? "",
      body.jdText ?? "",
    );
    if (validationError) {
      return NextResponse.json(
        { error: validationError, code: "VALIDATION_ERROR" },
        { status: 400 },
      );
    }

    const result = await mockAnalyze(body.resumeText, body.jdText);
    return NextResponse.json(result);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Analyze failed";
    return NextResponse.json(
      { error: message, code: "ANALYZE_FAILED" },
      { status: 500 },
    );
  }
}
