import { LinearGradient } from "expo-linear-gradient";
import * as Linking from "expo-linking";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  Nunito_400Regular,
  Nunito_600SemiBold,
  Nunito_700Bold,
} from "@expo-google-fonts/nunito";
import { Raleway_700Bold } from "@expo-google-fonts/raleway";
import { useFonts } from "expo-font";
import useUser from "@/hooks/auth/useUser";
import { supabase } from "@/utils/supabase";

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default function ResetPasswordScreen() {
  const { code, token_hash: tokenHash, type } = useLocalSearchParams<{
    code?: string | string[];
    token_hash?: string | string[];
    type?: string | string[];
  }>();
  const [ready, setReady] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const { refreshUser } = useUser();
  const [fontsLoaded, fontError] = useFonts({
    Nunito_400Regular,
    Nunito_600SemiBold,
    Nunito_700Bold,
    Raleway_700Bold,
  });

  useEffect(() => {
    let active = true;
    const establishRecoverySession = async () => {
      try {
        const initialUrl = await Linking.getInitialURL();
        const query = initialUrl ? Linking.parse(initialUrl).queryParams ?? {} : {};
        const hash = initialUrl?.split("#")[1] ?? "";
        const hashParams = new URLSearchParams(hash);
        const authCode = firstParam(code) ?? firstParam(query.code as string | string[] | undefined);
        const recoveryToken =
          firstParam(tokenHash) ??
          firstParam(query.token_hash as string | string[] | undefined);
        const recoveryType = firstParam(type) ?? firstParam(query.type as string | string[] | undefined);

        if (authCode) {
          const { error } = await supabase.auth.exchangeCodeForSession(authCode);
          if (error) throw error;
        } else if (recoveryToken && recoveryType === "recovery") {
          const { error } = await supabase.auth.verifyOtp({
            token_hash: recoveryToken,
            type: "recovery",
          });
          if (error) throw error;
        } else if (
          recoveryType === "recovery" &&
          hashParams.get("access_token") &&
          hashParams.get("refresh_token")
        ) {
          const { error } = await supabase.auth.setSession({
            access_token: hashParams.get("access_token")!,
            refresh_token: hashParams.get("refresh_token")!,
          });
          if (error) throw error;
        } else {
          const { data, error } = await supabase.auth.getSession();
          if (error) throw error;
          if (!data.session) {
            throw new Error("Open the password reset link from your email.");
          }
        }
      } catch (error) {
        if (active) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "This password reset link is invalid or expired."
          );
        }
      } finally {
        if (active) setReady(true);
      }
    };

    void establishRecoverySession();
    return () => {
      active = false;
    };
  }, [code, tokenHash, type]);

  if (!fontsLoaded && !fontError) return null;

  const handleUpdatePassword = async () => {
    if (!password || password !== confirmPassword) {
      setErrorMessage(
        password ? "Your passwords do not match." : "Enter a new password."
      );
      return;
    }

    setSubmitting(true);
    setErrorMessage("");
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      refreshUser();
      router.replace("/(tabs)");
    } catch (error) {
      console.error("Password update failed:", error);
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to update password."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <LinearGradient colors={["#E5ECF9", "#F6F7F9"]} style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Choose a new password</Text>
        {!ready ? (
          <ActivityIndicator color="#2467EC" style={styles.loader} />
        ) : errorMessage && !password ? (
          <>
            <Text accessibilityRole="alert" style={styles.error}>
              {errorMessage}
            </Text>
            <TouchableOpacity
              accessibilityRole="button"
              onPress={() => router.replace("/(routes)/forgot-password")}
              style={styles.button}
            >
              <Text style={styles.buttonText}>Request another link</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <TextInput
              autoCapitalize="none"
              autoComplete="new-password"
              placeholder="New password"
              secureTextEntry
              style={styles.input}
              textContentType="newPassword"
              value={password}
              onChangeText={setPassword}
            />
            <TextInput
              autoCapitalize="none"
              autoComplete="new-password"
              placeholder="Confirm new password"
              secureTextEntry
              style={styles.input}
              textContentType="newPassword"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
            />
            {errorMessage ? (
              <Text accessibilityRole="alert" style={styles.error}>
                {errorMessage}
              </Text>
            ) : null}
            <TouchableOpacity
              accessibilityRole="button"
              disabled={submitting}
              onPress={() => void handleUpdatePassword()}
              style={[styles.button, submitting && styles.disabledButton]}
            >
              {submitting ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.buttonText}>Update password</Text>
              )}
            </TouchableOpacity>
          </>
        )}
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
  },
  content: {
    width: "100%",
  },
  title: {
    color: "#17191D",
    fontFamily: "Raleway_700Bold",
    fontSize: 26,
    marginBottom: 20,
    textAlign: "center",
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    color: "#17191D",
    fontFamily: "Nunito_400Regular",
    fontSize: 16,
    height: 54,
    marginBottom: 14,
    paddingHorizontal: 16,
  },
  loader: {
    marginTop: 20,
  },
  error: {
    color: "#B42318",
    fontFamily: "Nunito_600SemiBold",
    marginVertical: 12,
    textAlign: "center",
  },
  button: {
    alignItems: "center",
    backgroundColor: "#2467EC",
    borderRadius: 10,
    justifyContent: "center",
    marginTop: 12,
    minHeight: 52,
  },
  disabledButton: {
    opacity: 0.7,
  },
  buttonText: {
    color: "#FFFFFF",
    fontFamily: "Nunito_700Bold",
    fontSize: 16,
  },
});
