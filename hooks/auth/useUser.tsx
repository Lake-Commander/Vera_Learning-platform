import React, { useEffect, useState } from "react";
import { apiRequest } from "@/utils/api";
import { supabase } from "@/utils/supabase";

export default function useUser() {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User>();
  const [error, setError] = useState("");
  const [refetch, setRefetch] = useState(false);

  useEffect(() => {
    const subscription = async () => {
      const { data } = await supabase.auth.getSession();
      if (!data.session) {
        setLoading(false);
        return;
      }

      try {
        const response = await apiRequest<{ user: User }>("/me");
        setUser(response.user);
      } catch (error) {
        setError(error instanceof Error ? error.message : "Unable to load user.");
      } finally {
        setLoading(false);
      }
    };
    subscription();
  }, [refetch]);

  return { loading, user, error, setRefetch, refetch };
}
