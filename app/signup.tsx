import { Redirect, useLocalSearchParams } from "expo-router";

export default function SignupAlias() {
  const { returnTo } = useLocalSearchParams<{ returnTo?: string }>();
  return (
    <Redirect
      href={{
        pathname: "/(routes)/sign-up",
        params: returnTo ? { returnTo } : undefined,
      }}
    />
  );
}
