import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import { useState, type ReactNode } from "react";
import {
  ActivityIndicator,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Toast } from "react-native-toast-notifications";
import { supabase } from "@/utils/supabase";
import useUser from "@/hooks/auth/useUser";
import { Container, GlassCard, PageShell, SafeImage } from "./ui";
import { unsplash } from "./theme";

function AuthFrame({
  title,
  detail,
  children,
}: {
  title: string;
  detail: string;
  children: ReactNode;
}) {
  return (
    <PageShell>
      <Container className="flex-1 py-10 md:py-16">
        <GlassCard className="mx-auto w-full max-w-[1020px] flex-col overflow-hidden rounded-3xl md:flex-row">
          <View className="relative min-h-[260px] flex-1 md:min-h-[640px]">
            <SafeImage
              className="absolute inset-0 h-full w-full"
              label="A welcoming learning community"
              source={unsplash.learners}
            />
            <LinearGradient
              colors={["rgba(9,13,22,0.12)", "rgba(9,13,22,0.92)"]}
              style={{ bottom: 0, left: 0, position: "absolute", right: 0, top: 0 }}
            />
            <View className="absolute bottom-0 left-0 right-0 p-6 md:p-9">
              <View className="self-start rounded-full border border-white/15 bg-black/20 px-3 py-1.5">
                <Text className="text-[10px] font-bold uppercase tracking-[1.4px] text-cyan-100">
                  Your next step starts here
                </Text>
              </View>
              <Text className="mt-4 max-w-md text-3xl font-extrabold leading-tight text-white md:text-4xl">
                Make room for the future you’re building.
              </Text>
              <Text className="mt-3 max-w-md text-sm leading-6 text-slate-200">
                Courses, practice, and career preparation that help your progress feel real.
              </Text>
            </View>
          </View>
          <View className="flex-1 justify-center p-6 md:p-10">
            <Text className="text-xs font-bold uppercase tracking-[2px] text-cyan-300">Fanavera</Text>
            <Text className="mt-3 text-3xl font-extrabold text-white">{title}</Text>
            <Text className="mt-2 text-sm leading-6 text-slate-400">{detail}</Text>
            <View className="mt-7">{children}</View>
          </View>
        </GlassCard>
      </Container>
    </PageShell>
  );
}

export function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [authError, setAuthError] = useState("");
  const { refreshUser } = useUser();
  const { returnTo } = useLocalSearchParams<{ returnTo?: string }>();

  const signIn = async () => {
    if (!email.trim() || !password) {
      setAuthError("Enter your email and password.");
      return;
    }
    setSubmitting(true);
    setAuthError("");
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });
      if (error) throw error;
      refreshUser();
      router.replace(returnTo === "cart" ? "/(routes)/cart" : "/(tabs)");
    } catch (error) {
      console.error("Web sign-in failed:", error);
      const message = error instanceof Error ? error.message : "Unable to sign in.";
      setAuthError(message);
      Toast.show(message, { type: "danger" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthFrame detail="Sign in to pick up where you left off." title="Welcome back">
      <View className="gap-4">
        <View>
          <Text className="mb-2 text-xs font-bold text-slate-300">Email address</Text>
          <TextInput
            autoCapitalize="none"
            autoComplete="email"
            autoCorrect={false}
            className="h-12 rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm text-white outline-none focus:border-indigo-300/50"
            keyboardType="email-address"
            onChangeText={setEmail}
            placeholder="you@example.com"
            placeholderTextColor="#64748B"
            textContentType="emailAddress"
            value={email}
          />
        </View>
        <View>
          <View className="mb-2 flex-row items-center justify-between">
            <Text className="text-xs font-bold text-slate-300">Password</Text>
            <Pressable onPress={() => router.push("/(routes)/forgot-password")}>
              <Text className="text-xs font-bold text-cyan-200">Forgot password?</Text>
            </Pressable>
          </View>
          <View className="flex-row items-center rounded-xl border border-white/10 bg-white/[0.04] pr-3 focus:border-indigo-300/50">
            <TextInput
              autoCapitalize="none"
              autoComplete="current-password"
              className="h-12 flex-1 px-4 text-sm text-white outline-none"
              onChangeText={setPassword}
              onSubmitEditing={() => void signIn()}
              placeholder="Your password"
              placeholderTextColor="#64748B"
              secureTextEntry={!showPassword}
              textContentType="password"
              value={password}
            />
            <Pressable accessibilityRole="button" onPress={() => setShowPassword((value) => !value)}>
              <Text className="text-xs font-bold text-indigo-200">{showPassword ? "Hide" : "Show"}</Text>
            </Pressable>
          </View>
        </View>
        {authError ? <Text accessibilityRole="alert" className="text-sm text-rose-300">{authError}</Text> : null}
        <Pressable
          accessibilityRole="button"
          className={`mt-1 min-h-12 flex-row items-center justify-center rounded-xl bg-indigo-500 px-4 hover:bg-indigo-400 ${submitting ? "opacity-60" : ""}`}
          disabled={submitting}
          onPress={() => void signIn()}
        >
          {submitting ? <ActivityIndicator color="#FFFFFF" /> : <Text className="text-sm font-extrabold text-white">Sign in</Text>}
        </Pressable>
        <View className="flex-row items-center justify-center gap-2 pt-2">
          <Text className="text-xs text-slate-400">New to Fanavera?</Text>
          <Pressable onPress={() => router.push({ pathname: "/signup", params: returnTo ? { returnTo } : undefined })}>
            <Text className="text-xs font-extrabold text-cyan-200">Create an account</Text>
          </Pressable>
        </View>
      </View>
    </AuthFrame>
  );
}

export function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [userType, setUserType] = useState<"learner" | "organization">("learner");
  const [submitting, setSubmitting] = useState(false);
  const [authError, setAuthError] = useState("");
  const { refreshUser } = useUser();
  const { returnTo } = useLocalSearchParams<{ returnTo?: string }>();

  const signUp = async () => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!name.trim() || !normalizedEmail || !password) {
      setAuthError("Enter your name, email, and password.");
      return;
    }
    setSubmitting(true);
    setAuthError("");
    try {
      const { data, error } = await supabase.auth.signUp({
        email: normalizedEmail,
        password,
        options: { data: { name: name.trim(), account_type: userType } },
      });
      if (error) throw error;
      if (data.session) {
        refreshUser();
        router.replace(returnTo === "cart" ? "/(routes)/cart" : "/(tabs)");
      } else {
        await AsyncStorage.setItem("activation_email", normalizedEmail);
        if (returnTo === "cart") await AsyncStorage.setItem("activation_return_to", "cart");
        Toast.show("Check your email for the verification code.", { type: "success" });
        router.replace({
          pathname: "/(routes)/verifyAccount",
          params: returnTo ? { returnTo } : undefined,
        });
      }
    } catch (error) {
      console.error("Web sign-up failed:", error);
      const message = error instanceof Error ? error.message : "Unable to create your account.";
      setAuthError(message);
      Toast.show(message, { type: "danger" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthFrame detail="Choose a goal, start where you are, and build your next win." title="Create your account">
      <View className="gap-4">
        <View className="flex-row rounded-xl border border-white/10 bg-white/[0.03] p-1">
          {(["learner", "organization"] as const).map((type) => (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: userType === type }}
              className={`flex-1 items-center rounded-lg px-2 py-2.5 ${userType === type ? "bg-indigo-500/20" : ""}`}
              key={type}
              onPress={() => setUserType(type)}
            >
              <Text className={`text-xs font-bold capitalize ${userType === type ? "text-indigo-100" : "text-slate-500"}`}>
                {type === "organization" ? "Organization" : "Learner"}
              </Text>
            </Pressable>
          ))}
        </View>
        <View>
          <Text className="mb-2 text-xs font-bold text-slate-300">Full name</Text>
          <TextInput
            autoCapitalize="words"
            autoComplete="name"
            className="h-12 rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm text-white outline-none focus:border-indigo-300/50"
            onChangeText={setName}
            placeholder="Your name"
            placeholderTextColor="#64748B"
            textContentType="name"
            value={name}
          />
        </View>
        <View>
          <Text className="mb-2 text-xs font-bold text-slate-300">Email address</Text>
          <TextInput
            autoCapitalize="none"
            autoComplete="email"
            autoCorrect={false}
            className="h-12 rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm text-white outline-none focus:border-indigo-300/50"
            keyboardType="email-address"
            onChangeText={setEmail}
            placeholder="you@example.com"
            placeholderTextColor="#64748B"
            textContentType="emailAddress"
            value={email}
          />
        </View>
        <View>
          <Text className="mb-2 text-xs font-bold text-slate-300">Password</Text>
          <View className="flex-row items-center rounded-xl border border-white/10 bg-white/[0.04] pr-3 focus:border-indigo-300/50">
            <TextInput
              autoCapitalize="none"
              autoComplete="new-password"
              className="h-12 flex-1 px-4 text-sm text-white outline-none"
              onChangeText={setPassword}
              placeholder="Create a password"
              placeholderTextColor="#64748B"
              secureTextEntry={!showPassword}
              textContentType="newPassword"
              value={password}
            />
            <Pressable accessibilityRole="button" onPress={() => setShowPassword((value) => !value)}>
              <Text className="text-xs font-bold text-indigo-200">{showPassword ? "Hide" : "Show"}</Text>
            </Pressable>
          </View>
        </View>
        {authError ? <Text accessibilityRole="alert" className="text-sm text-rose-300">{authError}</Text> : null}
        <Pressable
          accessibilityRole="button"
          className={`mt-1 min-h-12 flex-row items-center justify-center rounded-xl bg-indigo-500 px-4 hover:bg-indigo-400 ${submitting ? "opacity-60" : ""}`}
          disabled={submitting}
          onPress={() => void signUp()}
        >
          {submitting ? <ActivityIndicator color="#FFFFFF" /> : <Text className="text-sm font-extrabold text-white">Create account</Text>}
        </Pressable>
        <View className="flex-row items-center justify-center gap-2 pt-2">
          <Text className="text-xs text-slate-400">Already have an account?</Text>
          <Pressable onPress={() => router.replace({ pathname: "/login", params: returnTo ? { returnTo } : undefined })}>
            <Text className="text-xs font-extrabold text-cyan-200">Sign in</Text>
          </Pressable>
        </View>
      </View>
    </AuthFrame>
  );
}
