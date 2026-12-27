import { createClient, type User as SupabaseAuthUser } from "@supabase/supabase-js";
import type { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { HttpError } from "@/lib/http";

export type AuthenticatedSupabaseUser = Omit<SupabaseAuthUser, "email"> & {
  email: string;
};

async function verifyAuthUser(request: Request): Promise<AuthenticatedSupabaseUser> {
  const authorization = request.headers.get("authorization");
  const match = authorization?.match(/^Bearer\s+(.+)$/i);
  if (!match) throw new HttpError(401, "Please sign in to continue.");

  const url = process.env.SUPABASE_URL;
  const anonKey = process.env.SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    throw new HttpError(503, "Supabase Auth is not configured on the server.");
  }

  const supabase = createClient(url, anonKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
  });

  try {
    const { data, error } = await supabase.auth.getUser(match[1]);
    if (error) {
      if (error.status === 401 || error.status === 403) {
        throw new HttpError(401, "Your session has expired. Please sign in again.");
      }
      console.error("Supabase Auth returned an error:", error.message);
      throw new HttpError(502, "Authentication service could not validate the session.");
    }
    if (!data.user?.id || !data.user.email) {
      throw new HttpError(401, "Supabase returned an invalid user.");
    }
    return { ...data.user, email: data.user.email };
  } catch (error) {
    if (error instanceof HttpError) throw error;
    console.error("Could not reach Supabase Auth:", error);
    throw new HttpError(502, "Authentication service could not be reached.");
  }
}

export function requireAuthUser(req: NextRequest): Promise<AuthenticatedSupabaseUser> {
  return verifyAuthUser(req);
}

export async function authenticatedUser(request: Request) {
  const authUser = await verifyAuthUser(request);
  const name =
    authUser.user_metadata.name ??
    authUser.user_metadata.full_name ??
    authUser.email.split("@")[0];

  return prisma.user.upsert({
    where: { id: authUser.id },
    create: {
      id: authUser.id,
      email: authUser.email.toLowerCase(),
      name: String(name),
    },
    update: {
      email: authUser.email.toLowerCase(),
      name: String(name),
    },
  });
}
