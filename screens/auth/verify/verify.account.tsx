import { supabase } from "@/utils/supabase";
import useUser from "@/hooks/auth/useUser";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, useLocalSearchParams } from "expo-router";
import { useRef, useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Toast } from "react-native-toast-notifications";

const CODE_LENGTH = 6;

export default function VerifyAccountScreen() {
  const [code, setCode] = useState(Array<string>(CODE_LENGTH).fill(""));
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const inputs = useRef<Array<{ focus: () => void } | null>>([]);
  const { refreshUser } = useUser();
  const { returnTo } = useLocalSearchParams<{ returnTo?: string }>();

  const handleInput = (text: string, index: number) => {
    const digits = text.replace(/\D/g, "");
    const nextCode = [...code];

    if (digits.length > 1) {
      for (let offset = 0; offset < digits.length && index + offset < CODE_LENGTH; offset++) {
        nextCode[index + offset] = digits[offset];
      }
      setCode(nextCode);
      inputs.current[Math.min(index + digits.length, CODE_LENGTH - 1)]?.focus();
      return;
    }

    nextCode[index] = digits;
    setCode(nextCode);
    if (digits && index < CODE_LENGTH - 1) {
      inputs.current[index + 1]?.focus();
    } else if (!digits && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  };

  const handleSubmit = async () => {
    const otp = code.join("");
    if (!/^\d{6}$/.test(otp)) {
      setErrorMessage("Enter the six-digit verification code.");
      return;
    }

    setSubmitting(true);
    setErrorMessage("");
    try {
      const email = await AsyncStorage.getItem("activation_email");
      if (!email) throw new Error("No pending sign-up was found. Sign up again.");

      const { data, error } = await supabase.auth.verifyOtp({
        email,
        token: otp,
        type: "signup",
      });
      if (error) throw error;
      if (!data.session) {
        throw new Error("Email verified. Please sign in to continue.");
      }

      let savedReturnTo: string | null = returnTo ?? null;
      try {
        savedReturnTo ??= await AsyncStorage.getItem("activation_return_to");
        await AsyncStorage.removeItem("activation_email");
        await AsyncStorage.removeItem("activation_return_to");
      } catch (storageError) {
        console.error("Could not clear pending verification data:", storageError);
      }
      refreshUser();
      Toast.show("Your account is verified.", { type: "success" });
      router.replace(
        returnTo === "cart" || savedReturnTo === "cart"
          ? "/(routes)/cart"
          : "/(tabs)"
      );
    } catch (error) {
      console.error("Account verification failed:", error);
      const message =
        error instanceof Error ? error.message : "The code could not be verified.";
      setErrorMessage(message);
      Toast.show(message, { type: "danger" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Verify your email</Text>
      <Text style={styles.description}>
        Enter the six-digit code sent to your email address.
      </Text>
      <View style={styles.codeRow}>
        {code.map((digit, index) => (
          <TextInput
            key={index}
            accessibilityLabel={`Verification digit ${index + 1}`}
            autoFocus={index === 0}
            keyboardType="number-pad"
            maxLength={CODE_LENGTH}
            onChangeText={(text) => handleInput(text, index)}
            onKeyPress={({ nativeEvent }) => {
              if (nativeEvent.key === "Backspace" && !code[index] && index > 0) {
                inputs.current[index - 1]?.focus();
              }
            }}
            ref={(input) => {
              inputs.current[index] = input;
            }}
            style={styles.codeInput}
            value={digit}
          />
        ))}
      </View>
      {errorMessage ? (
        <Text accessibilityRole="alert" style={styles.error}>
          {errorMessage}
        </Text>
      ) : null}
      <TouchableOpacity
        accessibilityRole="button"
        disabled={submitting}
        onPress={() => void handleSubmit()}
        style={[styles.submitButton, submitting && styles.disabledButton]}
      >
        {submitting ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.submitButtonText}>Verify account</Text>
        )}
      </TouchableOpacity>
      <View style={styles.loginRow}>
        <Text style={styles.loginText}>Already verified?</Text>
        <TouchableOpacity
          accessibilityRole="button"
          onPress={() => router.replace("/(routes)/login")}
        >
          <Text style={styles.link}>Sign in</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    backgroundColor: "#F6F7F9",
    flex: 1,
    justifyContent: "center",
    padding: 24,
  },
  title: {
    color: "#17191D",
    fontFamily: "Raleway_700Bold",
    fontSize: 24,
  },
  description: {
    color: "#575757",
    fontFamily: "Nunito_400Regular",
    fontSize: 16,
    marginTop: 8,
    textAlign: "center",
  },
  codeRow: {
    flexDirection: "row",
    gap: 6,
    justifyContent: "center",
    marginTop: 28,
    width: "100%",
  },
  codeInput: {
    backgroundColor: "#FFFFFF",
    borderColor: "#D5DCE8",
    borderRadius: 8,
    borderWidth: 1,
    color: "#17191D",
    flex: 1,
    fontFamily: "Nunito_700Bold",
    fontSize: 20,
    height: 52,
    maxWidth: 48,
    textAlign: "center",
  },
  error: {
    color: "#B42318",
    fontFamily: "Nunito_600SemiBold",
    marginTop: 14,
    textAlign: "center",
  },
  submitButton: {
    alignItems: "center",
    backgroundColor: "#2467EC",
    borderRadius: 10,
    justifyContent: "center",
    marginTop: 20,
    minHeight: 52,
    width: "100%",
  },
  disabledButton: {
    opacity: 0.7,
  },
  submitButtonText: {
    color: "#FFFFFF",
    fontFamily: "Nunito_700Bold",
    fontSize: 16,
  },
  loginRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
    marginTop: 24,
  },
  loginText: {
    color: "#575757",
    fontFamily: "Nunito_400Regular",
  },
  link: {
    color: "#2467EC",
    fontFamily: "Nunito_700Bold",
  },
});
