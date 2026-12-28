import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useFonts, Raleway_600SemiBold, Raleway_700Bold } from "@expo-google-fonts/raleway";
import {
  Nunito_400Regular,
  Nunito_600SemiBold,
  Nunito_700Bold,
} from "@expo-google-fonts/nunito";
import { supabase } from "@/utils/supabase";
import { Toast } from "react-native-toast-notifications";
import useUser from "@/hooks/auth/useUser";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [authError, setAuthError] = useState("");
  const { refreshUser } = useUser();
  const { returnTo } = useLocalSearchParams<{ returnTo?: string }>();

  const [fontsLoaded, fontError] = useFonts({
    Raleway_600SemiBold,
    Raleway_700Bold,
    Nunito_400Regular,
    Nunito_600SemiBold,
    Nunito_700Bold,
  });

  if (!fontsLoaded && !fontError) return null;

  const handleSignIn = async () => {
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
      console.error("Sign-in failed:", error);
      const message =
        error instanceof Error ? error.message : "Unable to sign in.";
      setAuthError(message);
      Toast.show(message, { type: "danger" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <LinearGradient colors={["#E5ECF9", "#F6F7F9"]} style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Image
          style={styles.image}
          source={require("@/assets/sign-in/sign_in.png")}
        />
        <Text style={styles.title}>Welcome back</Text>
        <Text style={styles.description}>Sign in to continue learning.</Text>

        <View style={styles.form}>
          <TextInput
            style={styles.input}
            autoCapitalize="none"
            autoComplete="email"
            autoCorrect={false}
            keyboardType="email-address"
            placeholder="Email address"
            returnKeyType="next"
            textContentType="emailAddress"
            value={email}
            onChangeText={setEmail}
          />
          <View style={styles.passwordRow}>
            <TextInput
              style={styles.passwordInput}
              autoCapitalize="none"
              autoComplete="password"
              placeholder="Password"
              returnKeyType="done"
              secureTextEntry={!passwordVisible}
              textContentType="password"
              value={password}
              onChangeText={setPassword}
              onSubmitEditing={() => void handleSignIn()}
            />
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel={
                passwordVisible ? "Hide password" : "Show password"
              }
              onPress={() => setPasswordVisible((visible) => !visible)}
              style={styles.passwordToggle}
            >
              <Text style={styles.passwordToggleText}>
                {passwordVisible ? "Hide" : "Show"}
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            accessibilityRole="button"
            onPress={() => router.push("/(routes)/forgot-password")}
            style={styles.forgotButton}
          >
            <Text style={styles.link}>Forgot password?</Text>
          </TouchableOpacity>

          {authError ? (
            <Text accessibilityRole="alert" style={styles.error}>
              {authError}
            </Text>
          ) : null}

          <TouchableOpacity
            accessibilityRole="button"
            disabled={submitting}
            onPress={() => void handleSignIn()}
            style={[styles.submitButton, submitting && styles.disabledButton]}
          >
            {submitting ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.submitButtonText}>Sign in</Text>
            )}
          </TouchableOpacity>

          <View style={styles.signupRow}>
            <Text style={styles.signupText}>New to Fanavera?</Text>
            <TouchableOpacity
              accessibilityRole="button"
              onPress={() =>
                router.push({
                  pathname: "/(routes)/sign-up",
                  params: returnTo ? { returnTo } : undefined,
                })
              }
            >
              <Text style={styles.link}>Create account</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 24,
  },
  image: {
    alignSelf: "center",
    height: 190,
    marginBottom: 20,
    resizeMode: "contain",
    width: "70%",
  },
  title: {
    color: "#17191D",
    fontFamily: "Raleway_700Bold",
    fontSize: 28,
    textAlign: "center",
  },
  description: {
    color: "#575757",
    fontFamily: "Nunito_400Regular",
    fontSize: 16,
    marginTop: 6,
    textAlign: "center",
  },
  form: {
    marginTop: 28,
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
  passwordRow: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    flexDirection: "row",
    height: 54,
    paddingRight: 14,
  },
  passwordInput: {
    color: "#17191D",
    flex: 1,
    fontFamily: "Nunito_400Regular",
    fontSize: 16,
    height: "100%",
    paddingHorizontal: 16,
  },
  passwordToggle: {
    padding: 8,
  },
  passwordToggleText: {
    color: "#2467EC",
    fontFamily: "Nunito_600SemiBold",
  },
  forgotButton: {
    alignSelf: "flex-end",
    marginTop: 12,
    paddingVertical: 6,
  },
  link: {
    color: "#2467EC",
    fontFamily: "Nunito_700Bold",
  },
  error: {
    color: "#B42318",
    fontFamily: "Nunito_600SemiBold",
    marginTop: 8,
    textAlign: "center",
  },
  submitButton: {
    alignItems: "center",
    backgroundColor: "#2467EC",
    borderRadius: 10,
    justifyContent: "center",
    marginTop: 18,
    minHeight: 52,
  },
  disabledButton: {
    opacity: 0.7,
  },
  submitButtonText: {
    color: "#FFFFFF",
    fontFamily: "Raleway_700Bold",
    fontSize: 16,
  },
  signupRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
    justifyContent: "center",
    marginTop: 24,
  },
  signupText: {
    color: "#575757",
    fontFamily: "Nunito_400Regular",
  },
});
