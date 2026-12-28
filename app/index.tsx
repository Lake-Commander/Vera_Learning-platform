import useUser from "@/hooks/auth/useUser";
import { Redirect } from "expo-router";
import Loader from "@/components/loader/loader";

export default function TabsIndex() {
  const { authLoading, session } = useUser();
  return (
    <>
      {authLoading ? (
        <Loader />
      ) : (
        <Redirect href={session ? "/(tabs)" : "/(routes)/onboarding"} />
      )}
    </>
  );
}
