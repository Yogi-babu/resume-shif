import type {
  AnalyzeRequest,
  AnalyzeResponse,
  ApiErrorBody,
  GetRunResponse,
  TailorRequest,
  TailorResponse,
} from "@/lib/api-types";

async function parseJson<T>(res: Response): Promise<T> {
  const data = (await res.json()) as T | ApiErrorBody;
  if (!res.ok) {
    const err = data as ApiErrorBody;
    throw new Error(err.error ?? "Request failed");
  }
  return data as T;
}

export async function postAnalyze(
  body: AnalyzeRequest,
): Promise<AnalyzeResponse> {
  const res = await fetch("/api/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return parseJson<AnalyzeResponse>(res);
}

export async function postTailor(body: TailorRequest): Promise<TailorResponse> {
  const res = await fetch("/api/tailor", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return parseJson<TailorResponse>(res);
}

export async function getRun(runId: string): Promise<GetRunResponse> {
  const res = await fetch(`/api/runs/${runId}`);
  return parseJson<GetRunResponse>(res);
}
