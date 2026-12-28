import Loader from "@/components/loader/loader";
import useUser from "@/hooks/auth/useUser";
import { router } from "expo-router";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

export default function ProfileDetailsScreen() {
  const { user, loading, error, refreshUser } = useUser();

  if (loading) return <Loader />;

  return (
    <LinearGradient colors={["#E5ECF9", "#F6F7F9"]} style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Profile details</Text>
        {user ? (
          <View style={styles.card}>
            <View style={styles.row}>
              <Text style={styles.label}>Name</Text>
              <Text style={styles.value}>{user.name}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.row}>
              <Text style={styles.label}>Email</Text>
              <Text style={styles.value}>{user.email}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.row}>
              <Text style={styles.label}>Member since</Text>
              <Text style={styles.value}>
                {user.createdAt
                  ? new Date(user.createdAt).toLocaleDateString()
                  : "—"}
              </Text>
            </View>
          </View>
        ) : (
          <View style={styles.card}>
            <Text accessibilityRole="alert" style={styles.error}>
              {error ?? "Your account details are not available."}
            </Text>
            <TouchableOpacity
              accessibilityRole="button"
              onPress={refreshUser}
              style={styles.button}
            >
              <Text style={styles.buttonText}>Try again</Text>
            </TouchableOpacity>
          </View>
        )}
        <TouchableOpacity
          accessibilityRole="button"
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Text style={styles.backText}>Back to profile</Text>
        </TouchableOpacity>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  title: {
    color: "#17191D",
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 20,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 18,
  },
  row: {
    gap: 8,
    paddingVertical: 12,
  },
  label: {
    color: "#707783",
    fontSize: 14,
  },
  value: {
    color: "#17191D",
    fontSize: 16,
    fontWeight: "600",
  },
  divider: {
    backgroundColor: "#EDF0F5",
    height: 1,
  },
  error: {
    color: "#B42318",
    fontSize: 15,
    textAlign: "center",
  },
  button: {
    alignItems: "center",
    backgroundColor: "#2467EC",
    borderRadius: 8,
    marginTop: 16,
    padding: 12,
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  backButton: {
    alignSelf: "center",
    marginTop: 20,
    padding: 10,
  },
  backText: {
    color: "#2467EC",
    fontSize: 15,
    fontWeight: "600",
  },
});
