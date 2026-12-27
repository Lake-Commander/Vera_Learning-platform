import { errorResponse, json, optionsResponse } from "@/lib/http";
import { requireAuthUser } from "@/lib/auth";
import { getBurst } from "@/lib/study";
import type { NextRequest } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const user = await requireAuthUser(request);
    return json(await getBurst(request, user.id), 200, request);
  } catch (error) {
    return errorResponse(error, request);
  }
}

export function OPTIONS(request: Request) {
  return optionsResponse(request);
}
