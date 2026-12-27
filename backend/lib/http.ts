export class HttpError extends Error {
  constructor(
    public readonly status: number,
    message: string
  ) {
    super(message);
    this.name = "HttpError";
  }
}

function corsHeaders(request?: Request) {
  const headers = new Headers({
    "Cache-Control": "no-store",
    Vary: "Origin",
    "Access-Control-Allow-Methods": "GET, POST, PUT, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Max-Age": "86400",
  });
  const origin = request?.headers.get("origin");
  if (!origin) {
    headers.set("Access-Control-Allow-Origin", "*");
  } else {
    const allowed = (process.env.CORS_ORIGINS ??
      "http://localhost:8081,http://127.0.0.1:8081")
      .split(",")
      .map((item) => item.trim());
    if (allowed.includes(origin)) headers.set("Access-Control-Allow-Origin", origin);
  }
  return headers;
}

export function json(data: unknown, status = 200, request?: Request) {
  return Response.json(data, { status, headers: corsHeaders(request) });
}

export function errorResponse(error: unknown, request?: Request) {
  if (error instanceof HttpError) {
    return json({ message: error.message }, error.status, request);
  }
  console.error("API request failed:", error);
  return json({ message: "An unexpected server error occurred." }, 500, request);
}

export function optionsResponse(request: Request) {
  return new Response(null, { status: 204, headers: corsHeaders(request) });
}

export async function readJson(request: Request): Promise<Record<string, unknown>> {
  try {
    const body: unknown = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      throw new HttpError(400, "Request body must be a JSON object.");
    }
    return body as Record<string, unknown>;
  } catch (error) {
    if (error instanceof HttpError) throw error;
    throw new HttpError(400, "Request body must contain valid JSON.");
  }
}

export function requireString(value: unknown, label: string, maxLength = 10000) {
  if (typeof value !== "string" || !value.trim() || value.length > maxLength) {
    throw new HttpError(400, `${label} is invalid.`);
  }
  return value.trim();
}

export function uuid(value: unknown, label: string) {
  if (
    typeof value !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      value
    )
  ) {
    throw new HttpError(400, `${label} is invalid.`);
  }
  return value;
}
