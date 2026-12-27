export async function tenantApi<T>(
  orgSlug: string,
  section: "admin" | "instructor" | "parent",
  accessToken: string,
  init?: RequestInit
): Promise<T> {
  const response = await fetch(
    `/api/tenant/${encodeURIComponent(orgSlug)}/${section}`,
    {
      ...init,
      cache: "no-store",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        ...(init?.body ? { "Content-Type": "application/json" } : {}),
        ...init?.headers,
      },
    }
  );
  const payload: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      payload &&
      typeof payload === "object" &&
      "message" in payload &&
      typeof payload.message === "string"
        ? payload.message
        : `Tenant request failed (${response.status}).`;
    throw new Error(message);
  }
  return payload as T;
}

export function tenantAuthMessage(
  loading: boolean,
  accessToken: string | null,
  error: string | null
) {
  if (loading) return "Loading your account…";
  if (error) return error;
  if (!accessToken) return "Sign in with Supabase in this browser to continue.";
  return null;
}
