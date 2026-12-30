import { apiRequest } from "@/utils/api";
import useUser from "@/hooks/auth/useUser";
import { Feather, Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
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

function openCourse(course: CoursesType, enrolled = false) {
  router.push(
    enrolled
      ? {
          pathname: "/(routes)/course-access",
          params: { courseData: JSON.stringify(course) },
        }
      : {
          pathname: "/(routes)/course-details",
          params: { item: JSON.stringify(course) },
        }
  );
}

export default function LearningDashboard() {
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
      console.error("Unable to load learning dashboard:", error);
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

  const enrolledCourses = useMemo(() => {
    const enrolledIds = new Set(
      (user?.courses ?? []).map((course: { _id?: string }) =>
        String(course?._id ?? course)
      )
    );
    return allCourses.filter((course) => enrolledIds.has(String(course._id)));
  }, [allCourses, user?.courses]);
  const featuredCourses = useMemo(
    () =>
      allCourses
        .filter(
          (course) =>
            !enrolledCourses.some(
              (enrolled) => String(enrolled._id) === String(course._id)
            )
        )
        .slice(0, 4),
    [allCourses, enrolledCourses]
  );
  const lessonCount = enrolledCourses.reduce(
    (total, course) => total + (course.courseData?.length ?? 0),
    0
  );
  const desktop = width >= 980;

  return (
    <ScrollView
      contentContainerStyle={[
        styles.page,
        !desktop && styles.pageMobile,
        { paddingBottom: desktop ? 40 : 110 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.pageInner}>
        <View style={styles.pageHeader}>
          <View>
            <Text style={styles.pageEyebrow}>YOUR FANAVERA LEARNING SPACE</Text>
            <Text style={styles.pageTitle}>
              Welcome back{user?.name ? `, ${user.name.split(" ")[0]}` : ""}
            </Text>
            <Text style={styles.pageSubtitle}>
              One focused step today can take you somewhere new.
            </Text>
          </View>
          <TouchableOpacity
            accessibilityRole="button"
            onPress={() => router.push("/(tabs)/courses")}
            style={styles.headerAction}
          >
            <Feather name="compass" size={16} color="#FFFFFF" />
            <Text style={styles.headerActionText}>Explore courses</Text>
          </TouchableOpacity>
        </View>

        <LinearGradient
          colors={["#241A3A", "#44307B", "#654BC0"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.hero, !desktop && styles.heroMobile]}
        >
          <View style={styles.heroOrbLarge} />
          <View style={styles.heroOrbSmall} />
          <View style={styles.heroCopy}>
            <View style={styles.heroKickerRow}>
              <View style={styles.heroKickerDot} />
              <Text style={styles.heroKicker}>A GOOD DAY TO GROW</Text>
            </View>
            <Text style={styles.heroTitle}>
              Big goals are built{"\n"}one lesson at a time.
            </Text>
            <Text style={styles.heroDescription}>
              Keep your learning moving with courses made for the next step
              you want to take.
            </Text>
            <TouchableOpacity
              accessibilityRole="button"
              onPress={() =>
                enrolledCourses[0]
                  ? openCourse(enrolledCourses[0], true)
                  : router.push("/(tabs)/courses")
              }
              style={styles.heroButton}
            >
              <Text style={styles.heroButtonText}>
                {enrolledCourses.length ? "Continue learning" : "Find your first course"}
              </Text>
              <Feather name="arrow-up-right" size={16} color="#241A3A" />
            </TouchableOpacity>
          </View>
          <View style={styles.heroArt}>
            <Image
              accessibilityLabel="Vera, your Fanavera study companion"
              source={require("@/assets/homepage/vera-professional.png")}
              style={styles.veraImage}
              resizeMode="contain"
            />
            <View style={styles.heroNote}>
              <Ionicons name="sparkles" size={15} color="#D8B85D" />
              <Text style={styles.heroNoteText}>Your pace. Your progress.</Text>
            </View>
          </View>
        </LinearGradient>

        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <View style={[styles.statIcon, styles.statIconPurple]}>
              <Ionicons name="library-outline" size={20} color="#5A40B0" />
            </View>
            <View style={styles.statText}>
              <Text style={styles.statValue}>
                {userLoading || loadingCourses ? "..." : enrolledCourses.length}
              </Text>
              <Text style={styles.statLabel}>Courses in your library</Text>
            </View>
          </View>
          <View style={styles.statCard}>
            <View style={[styles.statIcon, styles.statIconGold]}>
              <Feather name="play-circle" size={19} color="#98721F" />
            </View>
            <View style={styles.statText}>
              <Text style={styles.statValue}>
                {userLoading || loadingCourses ? "..." : lessonCount}
              </Text>
              <Text style={styles.statLabel}>Lessons ready to explore</Text>
            </View>
          </View>
          <View style={styles.statCard}>
            <View style={[styles.statIcon, styles.statIconGreen]}>
              <Feather name="compass" size={18} color="#2E795B" />
            </View>
            <View style={styles.statText}>
              <Text style={styles.statValue}>
                {loadingCourses ? "..." : allCourses.length}
              </Text>
              <Text style={styles.statLabel}>Courses to discover</Text>
            </View>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionEyebrow}>YOUR LEARNING, AT A GLANCE</Text>
            <Text style={styles.sectionTitle}>Continue learning</Text>
          </View>
          {enrolledCourses.length > 0 ? (
            <TouchableOpacity
              accessibilityRole="button"
              onPress={() => router.push("/(tabs)/my-courses")}
              style={styles.textAction}
            >
              <Text style={styles.textActionLabel}>View my courses</Text>
              <Feather name="arrow-right" size={15} color="#5A40B0" />
            </TouchableOpacity>
          ) : null}
        </View>

        {userLoading || loadingCourses ? (
          <View style={styles.loadingPanel}>
            <ActivityIndicator color="#654BC0" />
            <Text style={styles.loadingText}>Gathering your learning space…</Text>
          </View>
        ) : errorMessage ? (
          <View style={styles.errorPanel}>
            <Text accessibilityRole="alert" style={styles.errorText}>
              {errorMessage}
            </Text>
            <TouchableOpacity
              accessibilityRole="button"
              onPress={() => void loadCourses()}
              style={styles.errorButton}
            >
              <Text style={styles.errorButtonText}>Try again</Text>
            </TouchableOpacity>
          </View>
        ) : enrolledCourses.length ? (
          <View style={styles.courseGrid}>
            {enrolledCourses.slice(0, 3).map((course) => (
              <TouchableOpacity
                accessibilityRole="button"
                key={String(course._id)}
                onPress={() => openCourse(course, true)}
                style={styles.courseCard}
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
                  <View style={styles.courseImageShade} />
                  <View style={styles.courseIcon}>
                    <Feather name="play" size={14} color="#FFFFFF" />
                  </View>
                </View>
                <View style={styles.courseCardBody}>
                  <Text style={styles.courseCategory}>
                    {course.categories?.split(",")[0]?.trim() || "YOUR COURSE"}
                  </Text>
                  <Text numberOfLines={2} style={styles.courseName}>
                    {course.name}
                  </Text>
                  <View style={styles.courseCardFooter}>
                    <Text style={styles.courseMeta}>
                      {course.courseData?.length ?? 0} lessons
                    </Text>
                    <Text style={styles.courseLink}>Resume course ↗</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        ) : (
          <View style={styles.emptyPanel}>
            <View style={styles.emptyIcon}>
              <Ionicons name="book-outline" size={22} color="#5A40B0" />
            </View>
            <View style={styles.emptyCopy}>
              <Text style={styles.emptyTitle}>Your learning library is ready</Text>
              <Text style={styles.emptyDescription}>
                Enroll in a course and your lessons will be waiting here.
              </Text>
            </View>
            <TouchableOpacity
              accessibilityRole="button"
              onPress={() => router.push("/(tabs)/courses")}
              style={styles.emptyButton}
            >
              <Text style={styles.emptyButtonText}>Browse courses</Text>
              <Feather name="arrow-right" size={15} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionEyebrow}>A FRESH PLACE TO START</Text>
            <Text style={styles.sectionTitle}>Explore something new</Text>
          </View>
          <TouchableOpacity
            accessibilityRole="button"
            onPress={() => router.push("/(tabs)/courses")}
            style={styles.textAction}
          >
            <Text style={styles.textActionLabel}>All courses</Text>
            <Feather name="arrow-right" size={15} color="#5A40B0" />
          </TouchableOpacity>
        </View>
        {featuredCourses.length ? (
          <View style={styles.courseGrid}>
            {featuredCourses.slice(0, desktop ? 4 : 2).map((course) => (
              <TouchableOpacity
                accessibilityRole="button"
                key={String(course._id)}
                onPress={() => openCourse(course)}
                style={styles.discoverCard}
              >
                <Image
                  source={
                    course.thumbnail?.url
                      ? { uri: course.thumbnail.url }
                      : require("@/assets/empty_cart.png")
                  }
                  style={styles.discoverImage}
                  resizeMode="cover"
                />
                <Text style={styles.courseCategory}>
                  {course.categories?.split(",")[0]?.trim() || "COURSE"}
                </Text>
                <Text numberOfLines={2} style={styles.discoverName}>
                  {course.name}
                </Text>
                <View style={styles.discoverFooter}>
                  <Text style={styles.courseMeta}>
                    {course.courseData?.length ?? 0} lessons
                  </Text>
                  <Text style={styles.courseLink}>
                    {course.price === 0 ? "Free" : `₦${course.price.toLocaleString()}`}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        ) : !loadingCourses && !errorMessage ? (
          <View style={styles.noDiscover}>
            <Text style={styles.noDiscoverText}>
              New courses will appear here as they are published.
            </Text>
          </View>
        ) : null}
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
  pageMobile: { paddingHorizontal: 18, paddingTop: 79 },
  pageInner: { maxWidth: 1320, width: "100%" },
  pageHeader: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 25,
  },
  pageEyebrow: {
    color: "#92869F",
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1.4,
  },
  pageTitle: {
    color: "#271D3A",
    fontSize: 27,
    fontWeight: "900",
    letterSpacing: -0.5,
    marginTop: 5,
  },
  pageSubtitle: { color: "#80798B", fontSize: 12, marginTop: 5 },
  headerAction: {
    alignItems: "center",
    backgroundColor: "#5A40B0",
    borderRadius: 12,
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 15,
    paddingVertical: 11,
  },
  headerActionText: { color: "#FFFFFF", fontSize: 11, fontWeight: "800" },
  hero: {
    borderRadius: 23,
    flexDirection: "row",
    justifyContent: "space-between",
    minHeight: 248,
    overflow: "hidden",
    paddingHorizontal: 32,
    paddingVertical: 30,
  },
  heroMobile: { minHeight: 280, paddingHorizontal: 22, paddingVertical: 24 },
  heroCopy: { flex: 1, justifyContent: "center", maxWidth: 600, zIndex: 1 },
  heroKickerRow: { alignItems: "center", flexDirection: "row", gap: 8 },
  heroKickerDot: {
    backgroundColor: "#E8C770",
    borderRadius: 4,
    height: 7,
    width: 7,
  },
  heroKicker: {
    color: "#E8C770",
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1.4,
  },
  heroTitle: {
    color: "#FFFFFF",
    fontSize: 31,
    fontWeight: "900",
    letterSpacing: -0.6,
    lineHeight: 38,
    marginTop: 14,
  },
  heroDescription: {
    color: "#E5DEF2",
    fontSize: 12,
    lineHeight: 19,
    marginTop: 9,
    maxWidth: 430,
  },
  heroButton: {
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: "#F0D98C",
    borderRadius: 12,
    flexDirection: "row",
    gap: 9,
    marginTop: 17,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  heroButtonText: { color: "#241A3A", fontSize: 11, fontWeight: "900" },
  heroArt: {
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 18,
    position: "relative",
    width: 220,
  },
  veraImage: { height: 195, width: 175 },
  heroNote: {
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.12)",
    borderColor: "rgba(255,255,255,0.16)",
    borderRadius: 18,
    borderWidth: 1,
    bottom: 1,
    flexDirection: "row",
    gap: 7,
    paddingHorizontal: 11,
    paddingVertical: 8,
    position: "absolute",
  },
  heroNoteText: { color: "#FFFFFF", fontSize: 9, fontWeight: "700" },
  heroOrbLarge: {
    backgroundColor: "rgba(255,255,255,0.05)",
    borderRadius: 160,
    height: 320,
    position: "absolute",
    right: -80,
    top: -110,
    width: 320,
  },
  heroOrbSmall: {
    borderColor: "rgba(255,255,255,0.09)",
    borderRadius: 110,
    borderWidth: 1,
    height: 220,
    position: "absolute",
    right: 42,
    top: 60,
    width: 220,
  },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 13, marginTop: 16 },
  statCard: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderColor: "#EBE7F1",
    borderRadius: 17,
    borderWidth: 1,
    flex: 1,
    minWidth: 185,
    paddingHorizontal: 15,
    paddingVertical: 14,
  },
  statIcon: {
    alignItems: "center",
    borderRadius: 12,
    height: 38,
    justifyContent: "center",
    width: 38,
  },
  statIconPurple: { backgroundColor: "#F0EBFC" },
  statIconGold: { backgroundColor: "#FBF2D9" },
  statIconGreen: { backgroundColor: "#E5F3EC" },
  statText: { flex: 1, marginLeft: 12 },
  statValue: { color: "#2A203D", fontSize: 19, fontWeight: "900" },
  statLabel: { color: "#898292", fontSize: 10, marginTop: 3 },
  sectionHeader: {
    alignItems: "flex-end",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 14,
    marginTop: 31,
  },
  sectionEyebrow: {
    color: "#92869F",
    fontSize: 8,
    fontWeight: "900",
    letterSpacing: 1.2,
  },
  sectionTitle: {
    color: "#2A203D",
    fontSize: 19,
    fontWeight: "900",
    marginTop: 4,
  },
  textAction: { alignItems: "center", flexDirection: "row", gap: 6, padding: 5 },
  textActionLabel: { color: "#5A40B0", fontSize: 10, fontWeight: "800" },
  loadingPanel: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderColor: "#EBE7F1",
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: "row",
    gap: 11,
    padding: 20,
  },
  loadingText: { color: "#81798D", fontSize: 11 },
  errorPanel: {
    alignItems: "center",
    backgroundColor: "#FFF9F8",
    borderColor: "#F1D4D0",
    borderRadius: 15,
    borderWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 17,
  },
  errorText: { color: "#9E352E", flex: 1, fontSize: 11 },
  errorButton: {
    backgroundColor: "#5A40B0",
    borderRadius: 9,
    marginLeft: 10,
    paddingHorizontal: 13,
    paddingVertical: 8,
  },
  errorButtonText: { color: "#FFFFFF", fontSize: 10, fontWeight: "800" },
  courseGrid: { flexDirection: "row", flexWrap: "wrap", gap: 14 },
  courseCard: {
    backgroundColor: "#FFFFFF",
    borderColor: "#EBE7F1",
    borderRadius: 17,
    borderWidth: 1,
    flexGrow: 1,
    maxWidth: 380,
    minWidth: 230,
    overflow: "hidden",
    width: "30%",
  },
  courseImageWrap: { height: 145, overflow: "hidden", position: "relative" },
  courseImage: { height: "100%", width: "100%" },
  courseImageShade: {
    backgroundColor: "rgba(36,26,58,0.08)",
    bottom: 0,
    left: 0,
    position: "absolute",
    right: 0,
    top: 0,
  },
  courseIcon: {
    alignItems: "center",
    backgroundColor: "#5A40B0",
    borderColor: "#FFFFFF",
    borderRadius: 18,
    borderWidth: 2,
    bottom: 12,
    height: 36,
    justifyContent: "center",
    position: "absolute",
    right: 13,
    width: 36,
  },
  courseCardBody: { padding: 14 },
  courseCategory: {
    color: "#987B36",
    fontSize: 8,
    fontWeight: "900",
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  courseName: {
    color: "#2A203D",
    fontSize: 13,
    fontWeight: "800",
    lineHeight: 19,
    marginTop: 6,
    minHeight: 38,
  },
  courseCardFooter: {
    alignItems: "center",
    borderTopColor: "#F0EDF3",
    borderTopWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
    paddingTop: 11,
  },
  courseMeta: { color: "#8D8695", fontSize: 9, fontWeight: "600" },
  courseLink: { color: "#5A40B0", fontSize: 9, fontWeight: "900" },
  emptyPanel: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderColor: "#EBE7F1",
    borderRadius: 17,
    borderWidth: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    padding: 17,
  },
  emptyIcon: {
    alignItems: "center",
    backgroundColor: "#F0EBFC",
    borderRadius: 14,
    height: 44,
    justifyContent: "center",
    width: 44,
  },
  emptyCopy: { flex: 1, marginLeft: 13, minWidth: 185 },
  emptyTitle: { color: "#2A203D", fontSize: 12, fontWeight: "800" },
  emptyDescription: { color: "#888191", fontSize: 10, marginTop: 5 },
  emptyButton: {
    alignItems: "center",
    backgroundColor: "#5A40B0",
    borderRadius: 10,
    flexDirection: "row",
    gap: 8,
    marginLeft: 12,
    paddingHorizontal: 13,
    paddingVertical: 10,
  },
  emptyButtonText: { color: "#FFFFFF", fontSize: 10, fontWeight: "800" },
  discoverCard: {
    backgroundColor: "#FFFFFF",
    borderColor: "#EBE7F1",
    borderRadius: 16,
    borderWidth: 1,
    flexGrow: 1,
    maxWidth: 300,
    minWidth: 205,
    overflow: "hidden",
    padding: 12,
    width: "22%",
  },
  discoverImage: {
    backgroundColor: "#EAE4F2",
    borderRadius: 11,
    height: 115,
    marginBottom: 11,
    width: "100%",
  },
  discoverName: {
    color: "#2A203D",
    fontSize: 12,
    fontWeight: "800",
    lineHeight: 17,
    marginTop: 6,
    minHeight: 34,
  },
  discoverFooter: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
  },
  noDiscover: {
    backgroundColor: "#FFFFFF",
    borderColor: "#EBE7F1",
    borderRadius: 14,
    borderWidth: 1,
    padding: 18,
  },
  noDiscoverText: { color: "#898292", fontSize: 11 },
});
