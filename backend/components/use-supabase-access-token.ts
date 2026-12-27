"use client";

import { useEffect, useState } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase-browser";

export function useSupabaseAccessToken() {
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    try {
      const supabase = getSupabaseBrowserClient();
      const { data } = supabase.auth.onAuthStateChange((_event, session) => {
        if (active) setAccessToken(session?.access_token ?? null);
      });

      void supabase.auth
        .getSession()
        .then(({ data: sessionData, error: sessionError }) => {
          if (!active) return;
          if (sessionError) setError(sessionError.message);
          setAccessToken(sessionData.session?.access_token ?? null);
          setLoading(false);
        })
        .catch((sessionError: unknown) => {
          if (!active) return;
          setError(
            sessionError instanceof Error
              ? sessionError.message
              : "Could not read the Supabase session."
          );
          setLoading(false);
        });

      return () => {
        active = false;
        data.subscription.unsubscribe();
      };
    } catch (sessionError) {
      setError(
        sessionError instanceof Error
          ? sessionError.message
          : "Supabase browser authentication is unavailable."
      );
      setLoading(false);
    }

    return () => {
      active = false;
    };
  }, []);

  return { accessToken, loading, error };
}
