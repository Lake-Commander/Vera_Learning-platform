import Loader from "@/components/loader/loader";
import useUser from "@/hooks/auth/useUser";
import { apiRequest } from "@/utils/api";
import { Feather, Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { useCallback, useEffect, useState } from "react";
import {
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function EnrolledCoursesScreen() {
  const [courses, setCourses] = useState<CoursesType[]>([]);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const { loading: loadingUser, user } = useUser();

  const loadCourses = useCallback(async () => {
    if (!user) {
      setCourses([]);
      setLoadingCourses(false);
      return;
    }

    setLoadingCourses(true);
    setErrorMessage("");
    try {
      const { courses: allCourses } =
        await apiRequest<{ courses: CoursesType[] }>("/get-courses");
      const enrolledIds = new Set(
        (user.courses ?? []).map((course: { _id: string }) => String(course._id))
      );
      setCourses(
        allCourses.filter((course) => enrolledIds.has(String(course._id)))
      );
    } catch (error) {
      console.error("Unable to load enrolled courses:", error);
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to load your courses."
      );
    } finally {
      setLoadingCourses(false);
    }
  }, [user]);

  useEffect(() => {
    if (!loadingUser) void loadCourses();
  }, [loadCourses, loadingUser]);

  if (loadingUser || loadingCourses) return <Loader />;

  return (
    <LinearGradient colors={["#F8F6FF", "#F5F4F8"]} style={styles.container}>
      <FlatList
        contentContainerStyle={styles.list}
        data={courses}
        keyExtractor={(item) => String(item._id)}
        renderItem={({ item }) => (
          <TouchableOpacity
            accessibilityRole="button"
            onPress={() =>
              router.push({
                pathname: "/(routes)/course-access",
                params: { courseData: JSON.stringify(item) },
              })
            }
            style={styles.courseCard}
          >
            <Image
              source={
                item.thumbnail?.url
                  ? { uri: item.thumbnail.url }
                  : require("@/assets/empty_cart.png")
              }
              style={styles.courseImage}
            />
            <View style={styles.courseInfo}>
              <Text style={styles.category}>
                {item.categories?.split(",")[0]?.trim() || "YOUR COURSE"}
              </Text>
              <Text numberOfLines={2} style={styles.courseTitle}>
                {item.name}
              </Text>
              <Text style={styles.lessonText}>
                {item.courseData?.length ?? 0} lessons
              </Text>
              <View style={styles.openLink}>
                <Text style={styles.openLinkText}>Open course</Text>
                <Feather name="arrow-up-right" size={14} color="#5A40B0" />
              </View>
            </View>
          </TouchableOpacity>
        )}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.eyebrow}>YOUR LEARNING LIBRARY</Text>
            <Text style={styles.title}>My courses</Text>
            <Text style={styles.subtitle}>
              Your enrolled courses, ready whenever you are.
            </Text>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <View style={styles.emptyIcon}>
              <Ionicons name="library-outline" size={24} color="#5A40B0" />
            </View>
            <Text
              accessibilityRole={errorMessage ? "alert" : undefined}
              style={styles.message}
            >
              {errorMessage || "You haven't enrolled in any courses yet."}
            </Text>
            {errorMessage ? (
              <TouchableOpacity
                accessibilityRole="button"
                onPress={() => void loadCourses()}
                style={styles.retry}
              >
                <Text style={styles.retryText}>Try again</Text>
              </TouchableOpacity>
            ) : !courses.length ? (
              <TouchableOpacity
                accessibilityRole="button"
                onPress={() => router.push("/(tabs)/courses")}
                style={styles.retry}
              >
                <Text style={styles.retryText}>Explore courses</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        }
      />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  list: { flexGrow: 1, gap: 12, padding: 20, paddingBottom: 32 },
  header: { marginBottom: 7 },
  eyebrow: {
    color: "#92869F",
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1.2,
  },
  title: {
    color: "#2A203D",
    fontSize: 27,
    fontWeight: "900",
    marginTop: 6,
  },
  subtitle: { color: "#81798D", fontSize: 11, marginTop: 5 },
  courseCard: {
    backgroundColor: "#FFFFFF",
    borderColor: "#EBE7F1",
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: "row",
    minHeight: 128,
    overflow: "hidden",
    padding: 9,
  },
  courseImage: {
    backgroundColor: "#EAE4F2",
    borderRadius: 11,
    height: 110,
    width: 105,
  },
  courseInfo: { flex: 1, justifyContent: "center", marginLeft: 12 },
  category: {
    color: "#987B36",
    fontSize: 8,
    fontWeight: "900",
    letterSpacing: 0.8,
  },
  courseTitle: {
    color: "#2A203D",
    fontSize: 12,
    fontWeight: "800",
    lineHeight: 16,
    marginTop: 6,
  },
  lessonText: { color: "#898292", fontSize: 9, marginTop: 6 },
  openLink: { alignItems: "center", flexDirection: "row", gap: 5, marginTop: 8 },
  openLinkText: { color: "#5A40B0", fontSize: 10, fontWeight: "900" },
  empty: { alignItems: "center", paddingHorizontal: 20, paddingTop: 48 },
  emptyIcon: {
    alignItems: "center",
    backgroundColor: "#F0EBFC",
    borderRadius: 16,
    height: 48,
    justifyContent: "center",
    width: 48,
  },
  message: {
    color: "#57515F",
    fontSize: 12,
    lineHeight: 18,
    marginTop: 12,
    textAlign: "center",
  },
  retry: {
    backgroundColor: "#5A40B0",
    borderRadius: 10,
    marginTop: 14,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  retryText: { color: "#FFFFFF", fontSize: 11, fontWeight: "800" },
});
