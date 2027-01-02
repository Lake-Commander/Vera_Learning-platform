import { apiRequest } from "@/utils/api";
import useUser from "@/hooks/auth/useUser";
import { Feather, Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";

function openCourse(course: CoursesType) {
  router.push({
    pathname: "/(routes)/course-access",
    params: { courseData: JSON.stringify(course) },
  });
}

export default function EnrolledCoursesScreen() {
  const { user, loading: userLoading } = useUser();
  const { width } = useWindowDimensions();
  const [allCourses, setAllCourses] = useState<CoursesType[]>([]);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const loadCourses = useCallback(async () => {
    setLoadingCourses(true);
    setErrorMessage("");
    try {
      const response =
        await apiRequest<{ courses: CoursesType[] }>("/get-courses");
      setAllCourses(response.courses ?? []);
    } catch (error) {
      console.error("Unable to load enrolled courses:", error);
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to load your courses."
      );
    } finally {
      setLoadingCourses(false);
    }
  }, []);

  useEffect(() => {
    void loadCourses();
  }, [loadCourses]);

  const courses = useMemo(() => {
    const enrolledIds = new Set(
      (user?.courses ?? []).map((course: { _id?: string }) =>
        String(course?._id ?? course)
      )
    );
    return allCourses.filter((course) => enrolledIds.has(String(course._id)));
  }, [allCourses, user?.courses]);
  const columns = width >= 1350 ? 3 : width >= 850 ? 2 : 1;

  return (
    <ScrollView
      contentContainerStyle={[
        styles.page,
        width < 980 && styles.pageMobile,
        { paddingBottom: width >= 980 ? 44 : 112 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.pageInner}>
        <View style={styles.pageHeader}>
          <View>
            <Text style={styles.eyebrow}>YOUR LEARNING LIBRARY</Text>
            <Text style={styles.title}>My courses</Text>
            <Text style={styles.subtitle}>
              Your enrolled courses, ready whenever you are.
            </Text>
          </View>
          <TouchableOpacity
            accessibilityRole="button"
            onPress={() => router.push("/(tabs)/catalog")}
            style={styles.exploreButton}
          >
            <Feather name="plus" size={16} color="#FFFFFF" />
            <Text style={styles.exploreButtonText}>Find a course</Text>
          </TouchableOpacity>
        </View>

        {userLoading || loadingCourses ? (
          <View style={styles.messagePanel}>
            <ActivityIndicator color="#654BC0" />
            <Text style={styles.messageText}>Loading your courses…</Text>
          </View>
        ) : errorMessage ? (
          <View style={styles.messagePanel}>
            <Ionicons name="cloud-offline-outline" size={25} color="#A14A43" />
            <Text accessibilityRole="alert" style={styles.errorText}>
              {errorMessage}
            </Text>
            <TouchableOpacity
              accessibilityRole="button"
              onPress={() => void loadCourses()}
              style={styles.exploreButton}
            >
              <Text style={styles.exploreButtonText}>Try again</Text>
            </TouchableOpacity>
          </View>
        ) : courses.length ? (
          <View style={styles.courseGrid}>
            {courses.map((course) => (
              <TouchableOpacity
                accessibilityRole="button"
                key={String(course._id)}
                onPress={() => openCourse(course)}
                style={[
                  styles.courseCard,
                  columns === 1
                    ? { maxWidth: 650, width: "100%" }
                    : { width: columns === 3 ? "32%" : "48%" },
                ]}
              >
                <View style={styles.courseImageWrap}>
                  <Image
                    source={
                      course.thumbnail?.url
                        ? { uri: course.thumbnail.url }
                        : require("@/assets/empty_cart.png")
                    }
                    style={styles.courseImage}
                    resizeMode="cover"
                  />
                  <View style={styles.playButton}>
                    <Feather name="play" size={15} color="#FFFFFF" />
                  </View>
                </View>
                <View style={styles.courseBody}>
                  <Text style={styles.courseCategory}>
                    {course.categories?.split(",")[0]?.trim() || "YOUR COURSE"}
                  </Text>
                  <Text numberOfLines={2} style={styles.courseTitle}>
                    {course.name}
                  </Text>
                  <Text numberOfLines={2} style={styles.courseDescription}>
                    {course.description}
                  </Text>
                  <View style={styles.courseFooter}>
                    <View style={styles.lessonMeta}>
                      <Feather name="play-circle" size={14} color="#837A90" />
                      <Text style={styles.lessonText}>
                        {course.courseData?.length ?? 0} lessons
                      </Text>
                    </View>
                    <View style={styles.resumeLink}>
                      <Text style={styles.resumeText}>Open course</Text>
                      <Feather
                        name="arrow-up-right"
                        size={14}
                        color="#5A40B0"
                      />
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        ) : (
          <View style={styles.messagePanel}>
            <View style={styles.emptyIcon}>
              <Ionicons name="library-outline" size={24} color="#5A40B0" />
            </View>
            <Text style={styles.emptyTitle}>Your first course is waiting</Text>
            <Text style={styles.messageText}>
              Explore courses and enroll in a path that feels right for you.
            </Text>
            <TouchableOpacity
              accessibilityRole="button"
              onPress={() => router.push("/(tabs)/catalog")}
              style={styles.exploreButton}
            >
              <Text style={styles.exploreButtonText}>Explore courses</Text>
              <Feather name="arrow-right" size={14} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    alignItems: "center",
    backgroundColor: "#F7F6FA",
    minHeight: "100%",
    paddingHorizontal: 36,
    paddingTop: 32,
  },
  pageMobile: { paddingTop: 79 },
  pageInner: { maxWidth: 1320, width: "100%" },
  pageHeader: {
    alignItems: "flex-end",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 23,
  },
  eyebrow: {
    color: "#92869F",
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1.3,
  },
  title: {
    color: "#2A203D",
    fontSize: 29,
    fontWeight: "900",
    letterSpacing: -0.5,
    marginTop: 5,
  },
  subtitle: { color: "#81798D", fontSize: 12, marginTop: 5 },
  exploreButton: {
    alignItems: "center",
    backgroundColor: "#5A40B0",
    borderRadius: 11,
    flexDirection: "row",
    gap: 7,
    paddingHorizontal: 13,
    paddingVertical: 10,
  },
  exploreButtonText: { color: "#FFFFFF", fontSize: 10, fontWeight: "800" },
  messagePanel: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderColor: "#EBE7F1",
    borderRadius: 17,
    borderWidth: 1,
    padding: 28,
  },
  messageText: {
    color: "#837B8F",
    fontSize: 11,
    marginTop: 9,
    textAlign: "center",
  },
  errorText: {
    color: "#9E352E",
    fontSize: 11,
    marginTop: 10,
    textAlign: "center",
  },
  emptyIcon: {
    alignItems: "center",
    backgroundColor: "#F0EBFC",
    borderRadius: 15,
    height: 46,
    justifyContent: "center",
    width: 46,
  },
  emptyTitle: {
    color: "#2A203D",
    fontSize: 13,
    fontWeight: "800",
    marginTop: 12,
  },
  courseGrid: { flexDirection: "row", flexWrap: "wrap", gap: 16 },
  courseCard: {
    backgroundColor: "#FFFFFF",
    borderColor: "#EBE7F1",
    borderRadius: 17,
    borderWidth: 1,
    flexGrow: 0,
    minWidth: 250,
    overflow: "hidden",
  },
  courseImageWrap: { height: 165, overflow: "hidden", position: "relative" },
  courseImage: { height: "100%", width: "100%" },
  playButton: {
    alignItems: "center",
    backgroundColor: "#5A40B0",
    borderColor: "#FFFFFF",
    borderRadius: 19,
    borderWidth: 2,
    bottom: 12,
    height: 38,
    justifyContent: "center",
    position: "absolute",
    right: 12,
    width: 38,
  },
  courseBody: { padding: 15 },
  courseCategory: {
    color: "#987B36",
    fontSize: 8,
    fontWeight: "900",
    letterSpacing: 1,
  },
  courseTitle: {
    color: "#2A203D",
    fontSize: 14,
    fontWeight: "900",
    lineHeight: 19,
    marginTop: 7,
    minHeight: 38,
  },
  courseDescription: {
    color: "#81798D",
    fontSize: 10,
    lineHeight: 16,
    marginTop: 6,
    minHeight: 32,
  },
  courseFooter: {
    alignItems: "center",
    borderTopColor: "#F0EDF3",
    borderTopWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 13,
    paddingTop: 11,
  },
  lessonMeta: { alignItems: "center", flexDirection: "row", gap: 5 },
  lessonText: { color: "#8C8496", fontSize: 9 },
  resumeLink: { alignItems: "center", flexDirection: "row", gap: 5 },
  resumeText: { color: "#5A40B0", fontSize: 10, fontWeight: "900" },
});
