import { LinearGradient } from "expo-linear-gradient";
import * as Linking from "expo-linking";
import { router } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useFonts, Nunito_400Regular, Nunito_600SemiBold, Nunito_700Bold } from "@expo-google-fonts/nunito";
import { Raleway_700Bold } from "@expo-google-fonts/raleway";
import { supabase } from "@/utils/supabase";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [sent, setSent] = useState(false);
  const [fontsLoaded, fontError] = useFonts({
    Nunito_400Regular,
    Nunito_600SemiBold,
    Nunito_700Bold,
    Raleway_700Bold,
  });

  if (!fontsLoaded && !fontError) return null;

  const handleResetRequest = async () => {
    if (!email.trim()) {
      setErrorMessage("Enter the email address linked to your account.");
      return;
    }

    setSubmitting(true);
    setErrorMessage("");
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(
        email.trim().toLowerCase(),
        { redirectTo: Linking.createURL("reset-password") }
      );
      if (error) throw error;
      setSent(true);
    } catch (error) {
      console.error("Password reset request failed:", error);
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to send a password reset email."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <LinearGradient colors={["#E5ECF9", "#F6F7F9"]} style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Reset your password</Text>
        <Text style={styles.description}>
          We’ll send a secure password reset link to your email.
        </Text>
        {sent ? (
          <Text style={styles.success}>
            If an account exists for that email, a reset link is on its way.
          </Text>
        ) : (
          <>
            <TextInput
              autoCapitalize="none"
              autoComplete="email"
              autoCorrect={false}
              keyboardType="email-address"
              placeholder="Email address"
              style={styles.input}
              value={email}
              onChangeText={setEmail}
            />
            {errorMessage ? (
              <Text accessibilityRole="alert" style={styles.error}>
                {errorMessage}
              </Text>
            ) : null}
            <TouchableOpacity
              accessibilityRole="button"
              disabled={submitting}
              onPress={() => void handleResetRequest()}
              style={[styles.button, submitting && styles.disabledButton]}
            >
              {submitting ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.buttonText}>Send reset link</Text>
              )}
            </TouchableOpacity>
          </>
        )}
        <TouchableOpacity
          accessibilityRole="button"
          onPress={() => router.replace("/(routes)/login")}
          style={styles.backButton}
        >
          <Text style={styles.link}>Back to sign in</Text>
        </TouchableOpacity>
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
    textAlign: "center",
  },
  description: {
    color: "#575757",
    fontFamily: "Nunito_400Regular",
    fontSize: 16,
    marginBottom: 24,
    marginTop: 8,
    textAlign: "center",
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    color: "#17191D",
    fontFamily: "Nunito_400Regular",
    fontSize: 16,
    height: 54,
    paddingHorizontal: 16,
  },
  error: {
    color: "#B42318",
    fontFamily: "Nunito_600SemiBold",
    marginTop: 10,
    textAlign: "center",
  },
  success: {
    color: "#20724A",
    fontFamily: "Nunito_600SemiBold",
    fontSize: 16,
    marginTop: 12,
    textAlign: "center",
  },
  button: {
    alignItems: "center",
    backgroundColor: "#2467EC",
    borderRadius: 10,
    justifyContent: "center",
    marginTop: 16,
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
  backButton: {
    alignSelf: "center",
    marginTop: 24,
    padding: 8,
  },
  link: {
    color: "#2467EC",
    fontFamily: "Nunito_700Bold",
  },
});
