import { SERVER_URI } from "@/utils/uri";
import { supabase } from "@/utils/supabase";

type ApiRequestOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
  auth?: boolean;
};

type ApiErrorResponse = {
  message?: string;
};

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function readResponse<T>(response: Response): Promise<T> {
  const text = await response.text();
  let data: T | ApiErrorResponse | undefined;

  if (text) {
    try {
      data = JSON.parse(text) as T | ApiErrorResponse;
    } catch {
      throw new ApiError("The server returned an invalid response.", response.status);
    }
  }

  if (!response.ok) {
    const message =
      data && typeof data === "object" && "message" in data
        && typeof data.message === "string"
        ? data.message
        : undefined;
    throw new ApiError(message || `Request failed (${response.status}).`, response.status);
  }

  return data as T;
}

function createRequest(url: string, options: ApiRequestOptions, accessToken?: string) {
  const { auth, body: requestBody, ...requestOptions } = options;
  const headers = new Headers(requestOptions.headers);
  let body: BodyInit | undefined;

  if (requestBody !== undefined) {
    headers.set("Content-Type", "application/json");
    body = JSON.stringify(requestBody);
  }

  if (auth !== false && accessToken) {
    headers.set("Authorization", `Bearer ${accessToken}`);
  }

  return fetch(url, {
    ...requestOptions,
    headers,
    body,
  });
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const apiOrigin = SERVER_URI.replace(/\/api\/v1\/?$/, "");
  const url = path.startsWith("/api/")
    ? `${apiOrigin}${path}`
    : `${SERVER_URI}${path}`;
  let token: string | undefined;
  if (options.auth !== false) {
    const { data, error } = await supabase.auth.getSession();
    if (error) throw new ApiError(error.message, 401);
    token = data.session?.access_token;
  }

  let response = await createRequest(url, options, token);
  if (response.status === 401 && options.auth !== false) {
    const { data, error } = await supabase.auth.refreshSession();
    if (!error && data.session?.access_token) {
      response = await createRequest(url, options, data.session.access_token);
    }
  }
  return readResponse<T>(response);
}
