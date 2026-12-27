import { createHmac, timingSafeEqual } from "node:crypto";
import { HttpError } from "@/lib/http";

export type PaystackTransaction = {
  status: string;
  reference: string;
  amount: number;
  currency: string;
  metadata?: {
    userId?: string;
    trackId?: string;
    trackIds?: string[];
    durationDays?: number | null;
  };
};

export async function paystackRequest<T>(
  path: string,
  options: { method: "GET" | "POST"; body?: Record<string, unknown> }
): Promise<T> {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) throw new HttpError(503, "Paystack is not configured on the server.");
  let response: Response;
  try {
    response = await fetch(`https://api.paystack.co${path}`, {
      method: options.method,
      headers: {
        Authorization: `Bearer ${secret}`,
        "Content-Type": "application/json",
      },
      body: options.body ? JSON.stringify(options.body) : undefined,
      cache: "no-store",
    });
  } catch (error) {
    console.error("Could not reach Paystack:", error);
    throw new HttpError(502, "The payment provider could not be reached.");
  }

  const result = (await response.json().catch(() => null)) as
    | { status?: boolean; message?: string; data?: T }
    | null;
  if (!response.ok || !result?.status || result.data === undefined) {
    console.error("Paystack request failed:", result?.message ?? response.status);
    throw new HttpError(502, "The payment provider could not process the request.");
  }
  return result.data;
}

export function verifyPaystackSignature(rawBody: string, signature: string | null) {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret || !signature || !/^[a-f\d]{128}$/i.test(signature)) return false;
  const expected = Uint8Array.from(
    createHmac("sha512", secret).update(rawBody).digest()
  );
  const received = Uint8Array.from(Buffer.from(signature, "hex"));
  return received.length === expected.length && timingSafeEqual(received, expected);
}
