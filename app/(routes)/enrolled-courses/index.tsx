import CourseCard from "@/components/cards/course.card";
import Loader from "@/components/loader/loader";
import useUser from "@/hooks/auth/useUser";
import { apiRequest } from "@/utils/api";
import { LinearGradient } from "expo-linear-gradient";
import { useCallback, useEffect, useState } from "react";
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";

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
    <LinearGradient colors={["#E5ECF9", "#F6F7F9"]} style={styles.container}>
      <FlatList
        contentContainerStyle={styles.list}
        data={courses}
        keyExtractor={(item) => String(item._id)}
        renderItem={({ item }) => <CourseCard item={item} />}
        ListHeaderComponent={<Text style={styles.title}>My courses</Text>}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text accessibilityRole={errorMessage ? "alert" : undefined} style={styles.message}>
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
            ) : null}
          </View>
        }
      />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  list: {
    flexGrow: 1,
    padding: 16,
  },
  title: {
    color: "#17191D",
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 16,
  },
  empty: {
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 48,
  },
  message: {
    color: "#575757",
    fontSize: 16,
    textAlign: "center",
  },
  retry: {
    backgroundColor: "#2467EC",
    borderRadius: 8,
    marginTop: 16,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  retryText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
});
