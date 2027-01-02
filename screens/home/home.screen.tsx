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
  View,
} from "react-native";

function openCourse(course: CoursesType) {
  router.push({
    pathname: "/(routes)/course-details",
    params: { item: JSON.stringify(course) },
  });
}

export default function HomeScreen() {
  const { user, loading: userLoading } = useUser();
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
    () => allCourses.filter(
      (course) => !enrolledCourses.some((enrolled) => enrolled._id === course._id)
    ).slice(0, 6),
    [allCourses, enrolledCourses]
  );
  const lessonCount = enrolledCourses.reduce(
    (total, course) => total + (course.courseData?.length ?? 0),
    0
  );

  return (
    <LinearGradient colors={["#F8F6FF", "#F5F4F8"]} style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topBar}>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Open profile"
            onPress={() => router.push("/(tabs)/profile")}
            style={styles.avatarButton}
          >
            {user?.avatar?.url ? (
              <Image source={{ uri: user.avatar.url }} style={styles.avatar} />
            ) : (
              <Text style={styles.avatarInitial}>
                {user?.name?.trim()?.[0]?.toUpperCase() ?? "F"}
              </Text>
            )}
          </TouchableOpacity>
          <View style={styles.greeting}>
            <Text style={styles.greetingEyebrow}>YOUR LEARNING SPACE</Text>
            <Text style={styles.greetingName}>
              Hi{user?.name ? `, ${user.name.split(" ")[0]}` : " there"}
            </Text>
          </View>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Open your cart"
            onPress={() => router.push("/(routes)/cart")}
            style={styles.cartButton}
          >
            <Feather name="shopping-bag" size={20} color="#241A3A" />
          </TouchableOpacity>
        </View>

        <LinearGradient
          colors={["#241A3A", "#44307B", "#6449C4"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <View style={styles.heroOrb} />
          <Text style={styles.heroKicker}>MAKE ROOM FOR YOUR NEXT WIN</Text>
          <Text style={styles.heroTitle}>A little learning goes a long way.</Text>
          <Text style={styles.heroCopy}>
            Pick up where you left off or find a new course to move your goals
            forward.
          </Text>
          <TouchableOpacity
            accessibilityRole="button"
            onPress={() => router.push("/(tabs)/catalog")}
            style={styles.heroButton}
          >
            <Text style={styles.heroButtonText}>Explore courses</Text>
            <Feather name="arrow-up-right" size={17} color="#241A3A" />
          </TouchableOpacity>
          <View style={styles.heroBadge}>
            <Ionicons name="sparkles" size={15} color="#E6C16A" />
            <Text style={styles.heroBadgeText}>Your pace. Your progress.</Text>
          </View>
        </LinearGradient>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <View style={[styles.statIcon, styles.statIconPurple]}>
              <Ionicons name="library-outline" size={18} color="#654BC0" />
            </View>
            <Text style={styles.statValue}>{enrolledCourses.length}</Text>
            <Text style={styles.statLabel}>My courses</Text>
          </View>
          <View style={styles.statCard}>
            <View style={[styles.statIcon, styles.statIconGold]}>
              <Feather name="play-circle" size={17} color="#9A711A" />
            </View>
            <Text style={styles.statValue}>{lessonCount}</Text>
            <Text style={styles.statLabel}>Lessons to explore</Text>
          </View>
        </View>

        <View style={styles.sectionHeading}>
          <View>
            <Text style={styles.sectionEyebrow}>PICK UP YOUR MOMENTUM</Text>
            <Text style={styles.sectionTitle}>Continue learning</Text>
          </View>
          {enrolledCourses.length > 0 ? (
            <TouchableOpacity
              accessibilityRole="button"
              onPress={() => router.push("/(tabs)/my-courses")}
              style={styles.seeAllButton}
            >
              <Text style={styles.seeAllText}>See all</Text>
              <Feather name="arrow-right" size={15} color="#5A40B0" />
            </TouchableOpacity>
          ) : null}
        </View>

        {userLoading || loadingCourses ? (
          <ActivityIndicator color="#654BC0" style={styles.loader} />
        ) : errorMessage ? (
          <View style={styles.noticeCard}>
            <Text accessibilityRole="alert" style={styles.noticeText}>
              {errorMessage}
            </Text>
            <TouchableOpacity
              accessibilityRole="button"
              onPress={() => void loadCourses()}
              style={styles.noticeAction}
            >
              <Text style={styles.noticeActionText}>Try again</Text>
            </TouchableOpacity>
          </View>
        ) : enrolledCourses.length ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalCourses}
          >
            {enrolledCourses.map((course) => (
              <TouchableOpacity
                accessibilityRole="button"
                key={String(course._id)}
                onPress={() => openCourse(course)}
                style={styles.learningCard}
              >
                <Image
                  source={
                    course.thumbnail?.url
                      ? { uri: course.thumbnail.url }
                      : require("@/assets/empty_cart.png")
                  }
                  style={styles.learningImage}
                />
                <View style={styles.learningCardBody}>
                  <Text numberOfLines={1} style={styles.courseCategory}>
                    {course.categories?.split(",")[0]?.trim() || "YOUR COURSE"}
                  </Text>
                  <Text numberOfLines={2} style={styles.learningTitle}>
                    {course.name}
                  </Text>
                  <View style={styles.learningFooter}>
                    <Text style={styles.lessonCount}>
                      {course.courseData?.length ?? 0} lessons
                    </Text>
                    <View style={styles.continueButton}>
                      <Feather name="play" size={13} color="#FFFFFF" />
                      <Text style={styles.continueButtonText}>Open</Text>
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        ) : (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <Ionicons name="book-outline" size={23} color="#654BC0" />
            </View>
            <View style={styles.emptyCopy}>
              <Text style={styles.emptyTitle}>Your next chapter starts here</Text>
              <Text style={styles.emptyDescription}>
                Choose a course and make this learning space your own.
              </Text>
            </View>
            <TouchableOpacity
              accessibilityRole="button"
              onPress={() => router.push("/(tabs)/catalog")}
              style={styles.emptyAction}
            >
              <Text style={styles.emptyActionText}>Browse courses</Text>
              <Feather name="arrow-right" size={15} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        )}

        <View style={[styles.sectionHeading, styles.featuredHeading]}>
          <View>
            <Text style={styles.sectionEyebrow}>CURATED FOR YOUR NEXT STEP</Text>
            <Text style={styles.sectionTitle}>Find something new</Text>
          </View>
          <TouchableOpacity
            accessibilityRole="button"
            onPress={() => router.push("/(tabs)/catalog")}
            style={styles.seeAllButton}
          >
            <Text style={styles.seeAllText}>Browse</Text>
            <Feather name="arrow-right" size={15} color="#5A40B0" />
          </TouchableOpacity>
        </View>
        {loadingCourses ? (
          <ActivityIndicator color="#654BC0" style={styles.loader} />
        ) : featuredCourses.length ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalCourses}
          >
            {featuredCourses.map((course) => (
              <TouchableOpacity
                accessibilityRole="button"
                key={String(course._id)}
                onPress={() => openCourse(course)}
                style={styles.featuredCard}
              >
                <Image
                  source={
                    course.thumbnail?.url
                      ? { uri: course.thumbnail.url }
                      : require("@/assets/empty_cart.png")
                  }
                  style={styles.featuredImage}
                />
                <Text numberOfLines={1} style={styles.courseCategory}>
                  {course.categories?.split(",")[0]?.trim() || "COURSE"}
                </Text>
                <Text numberOfLines={2} style={styles.featuredTitle}>
                  {course.name}
                </Text>
                <View style={styles.featuredMeta}>
                  <Text style={styles.featuredLessonCount}>
                    {course.courseData?.length ?? 0} lessons
                  </Text>
                  <Feather name="arrow-up-right" size={16} color="#5A40B0" />
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        ) : (
          <Text style={styles.noFeaturedText}>
            New courses will appear here as they are published.
          </Text>
        )}
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 36 },
  topBar: { alignItems: "center", flexDirection: "row", marginBottom: 20 },
  avatarButton: {
    alignItems: "center",
    backgroundColor: "#E9E3FA",
    borderRadius: 22,
    height: 44,
    justifyContent: "center",
    overflow: "hidden",
    width: 44,
  },
  avatar: { height: 44, width: 44 },
  avatarInitial: { color: "#4F3A9A", fontSize: 17, fontWeight: "800" },
  greeting: { flex: 1, marginLeft: 11 },
  greetingEyebrow: {
    color: "#7A7190",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.15,
  },
  greetingName: {
    color: "#241A3A",
    fontSize: 19,
    fontWeight: "800",
    marginTop: 2,
  },
  cartButton: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderColor: "#EEEAF4",
    borderRadius: 14,
    borderWidth: 1,
    height: 44,
    justifyContent: "center",
    width: 44,
  },
  hero: { borderRadius: 25, minHeight: 260, overflow: "hidden", padding: 23 },
  heroOrb: {
    backgroundColor: "rgba(255,255,255,0.07)",
    borderRadius: 120,
    height: 240,
    position: "absolute",
    right: -78,
    top: -98,
    width: 240,
  },
  heroKicker: {
    color: "#E7C777",
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1.4,
  },
  heroTitle: {
    color: "#FFFFFF",
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -0.5,
    lineHeight: 34,
    marginTop: 14,
    maxWidth: 285,
  },
  heroCopy: {
    color: "#E1DCEF",
    fontSize: 13,
    lineHeight: 20,
    marginTop: 9,
    maxWidth: 300,
  },
  heroButton: {
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: "#F1D787",
    borderRadius: 13,
    flexDirection: "row",
    gap: 9,
    marginTop: 18,
    paddingHorizontal: 15,
    paddingVertical: 11,
  },
  heroButtonText: { color: "#241A3A", fontSize: 12, fontWeight: "800" },
  heroBadge: {
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: "rgba(255,255,255,0.11)",
    borderRadius: 20,
    flexDirection: "row",
    gap: 6,
    marginTop: 14,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  heroBadgeText: { color: "#F5F0FF", fontSize: 10, fontWeight: "700" },
  statsRow: { flexDirection: "row", gap: 11, marginTop: 14 },
  statCard: {
    backgroundColor: "#FFFFFF",
    borderColor: "#EEEAF4",
    borderRadius: 18,
    borderWidth: 1,
    flex: 1,
    minHeight: 106,
    padding: 13,
  },
  statIcon: {
    alignItems: "center",
    borderRadius: 10,
    height: 30,
    justifyContent: "center",
    width: 30,
  },
  statIconPurple: { backgroundColor: "#F0EBFC" },
  statIconGold: { backgroundColor: "#FBF2D9" },
  statValue: { color: "#241A3A", fontSize: 20, fontWeight: "900", marginTop: 8 },
  statLabel: { color: "#787184", fontSize: 10, fontWeight: "600", marginTop: 1 },
  sectionHeading: {
    alignItems: "flex-end",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 13,
    marginTop: 27,
  },
  sectionEyebrow: {
    color: "#8C7DB5",
    fontSize: 8,
    fontWeight: "900",
    letterSpacing: 1.1,
  },
  sectionTitle: {
    color: "#241A3A",
    fontSize: 19,
    fontWeight: "800",
    marginTop: 4,
  },
  seeAllButton: { alignItems: "center", flexDirection: "row", gap: 5, padding: 5 },
  seeAllText: { color: "#5A40B0", fontSize: 11, fontWeight: "800" },
  loader: { marginVertical: 25 },
  noticeCard: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderColor: "#F1D4D0",
    borderRadius: 16,
    borderWidth: 1,
    padding: 17,
  },
  noticeText: { color: "#9E352E", fontSize: 12, textAlign: "center" },
  noticeAction: {
    backgroundColor: "#5A40B0",
    borderRadius: 10,
    marginTop: 12,
    paddingHorizontal: 15,
    paddingVertical: 9,
  },
  noticeActionText: { color: "#FFFFFF", fontSize: 11, fontWeight: "800" },
  horizontalCourses: { gap: 12, paddingRight: 20 },
  learningCard: {
    backgroundColor: "#FFFFFF",
    borderColor: "#EEEAF4",
    borderRadius: 17,
    borderWidth: 1,
    overflow: "hidden",
    width: 252,
  },
  learningImage: { backgroundColor: "#E9E3F4", height: 120, width: "100%" },
  learningCardBody: { padding: 13 },
  courseCategory: {
    color: "#957938",
    fontSize: 8,
    fontWeight: "900",
    letterSpacing: 1,
  },
  learningTitle: {
    color: "#241A3A",
    fontSize: 14,
    fontWeight: "800",
    lineHeight: 19,
    marginTop: 6,
    minHeight: 38,
  },
  learningFooter: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },
  lessonCount: { color: "#81798D", fontSize: 10, fontWeight: "600" },
  continueButton: {
    alignItems: "center",
    backgroundColor: "#5A40B0",
    borderRadius: 10,
    flexDirection: "row",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  continueButtonText: { color: "#FFFFFF", fontSize: 10, fontWeight: "800" },
  emptyCard: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderColor: "#EEEAF4",
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    padding: 15,
  },
  emptyIcon: {
    alignItems: "center",
    backgroundColor: "#F0EBFC",
    borderRadius: 14,
    height: 43,
    justifyContent: "center",
    width: 43,
  },
  emptyCopy: { flex: 1, marginLeft: 11, minWidth: 180 },
  emptyTitle: { color: "#241A3A", fontSize: 12, fontWeight: "800" },
  emptyDescription: {
    color: "#777184",
    fontSize: 10,
    lineHeight: 15,
    marginTop: 4,
  },
  emptyAction: {
    alignItems: "center",
    backgroundColor: "#5A40B0",
    borderRadius: 11,
    flexDirection: "row",
    gap: 7,
    justifyContent: "center",
    marginTop: 13,
    paddingHorizontal: 13,
    paddingVertical: 10,
    width: "100%",
  },
  emptyActionText: { color: "#FFFFFF", fontSize: 11, fontWeight: "800" },
  featuredHeading: { marginTop: 29 },
  featuredCard: {
    backgroundColor: "#FFFFFF",
    borderColor: "#EEEAF4",
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
    paddingBottom: 12,
    paddingHorizontal: 11,
    paddingTop: 11,
    width: 206,
  },
  featuredImage: {
    backgroundColor: "#E9E3F4",
    borderRadius: 11,
    height: 105,
    marginBottom: 10,
    width: "100%",
  },
  featuredTitle: {
    color: "#241A3A",
    fontSize: 12,
    fontWeight: "800",
    lineHeight: 17,
    marginTop: 5,
    minHeight: 34,
  },
  featuredMeta: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },
  featuredLessonCount: { color: "#81798D", fontSize: 9 },
  noFeaturedText: { color: "#81798D", fontSize: 12, lineHeight: 18 },
});
