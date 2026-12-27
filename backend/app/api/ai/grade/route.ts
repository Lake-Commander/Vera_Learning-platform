import { errorResponse, json, optionsResponse } from "@/lib/http";
import { gradeOpenAnswer } from "@/lib/study";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    return json(await gradeOpenAnswer(request), 200, request);
  } catch (error) {
    return errorResponse(error, request);
  }
}

export function OPTIONS(request: Request) {
  return optionsResponse(request);
}
