import { apiRequest } from "@/utils/api";
import { CURRENCY_CODE } from "@/utils/currency";
import { Feather, Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";

function openCourse(course: CoursesType) {
  router.push({
    pathname: "/(routes)/course-details",
    params: { item: JSON.stringify(course) },
  });
}

export default function WebCoursesScreen() {
  const { width } = useWindowDimensions();
  const [courses, setCourses] = useState<CoursesType[]>([]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const loadCatalog = useCallback(async () => {
    setLoading(true);
    setErrorMessage("");
    try {
      const response =
        await apiRequest<{ courses: CoursesType[] }>("/get-courses");
      setCourses(response.courses ?? []);
    } catch (error) {
      console.error("Unable to load course catalog:", error);
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to load courses."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  const categories = useMemo(
    () => [
      "All",
      ...new Set(
        courses.flatMap((course) =>
          (course.categories ?? "")
            .split(",")
            .map((category) => category.trim())
            .filter(Boolean)
        )
      ),
    ],
    [courses]
  );
  const visibleCourses = useMemo(() => {
    const query = search.trim().toLowerCase();
    return courses.filter((course) => {
      const matchesCategory =
        activeCategory === "All" ||
        (course.categories ?? "")
          .split(",")
          .some((category) => category.trim() === activeCategory);
      const matchesQuery =
        !query ||
        `${course.name} ${course.description} ${course.tags ?? ""}`
          .toLowerCase()
          .includes(query);
      return matchesCategory && matchesQuery;
    });
  }, [activeCategory, courses, search]);
  const columns = width >= 1350 ? 3 : width >= 870 ? 2 : 1;

  return (
    <ScrollView
      contentContainerStyle={[
        styles.page,
        { paddingBottom: width >= 980 ? 44 : 112 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.pageInner, width < 980 && styles.pageInnerMobile]}>
        <View style={styles.pageHeader}>
          <View>
            <Text style={styles.eyebrow}>CHOOSE YOUR NEXT STEP</Text>
            <Text style={styles.title}>Explore courses</Text>
            <Text style={styles.subtitle}>
              Find a practical path to your learning, career, and exam goals.
            </Text>
          </View>
          <View style={styles.headerNote}>
            <Ionicons name="sparkles" size={16} color="#A37A1A" />
            <Text style={styles.headerNoteText}>Learn at your own pace</Text>
          </View>
        </View>

        <View style={[styles.searchPanel, width < 980 && styles.searchPanelMobile]}>
          <View style={styles.searchBox}>
            <Feather name="search" size={17} color="#80778D" />
            <TextInput
              accessibilityLabel="Search courses"
              autoCapitalize="none"
              onChangeText={setSearch}
              placeholder="Search by course, skill, or keyword"
              placeholderTextColor="#A39CAA"
              returnKeyType="search"
              style={styles.searchInput}
              value={search}
            />
            {search ? (
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel="Clear search"
                onPress={() => setSearch("")}
              >
                <Feather name="x-circle" size={16} color="#948C9D" />
              </TouchableOpacity>
            ) : null}
          </View>
          <Text style={styles.searchHint}>
            Search across published courses and learning paths
          </Text>
        </View>

        <View style={styles.filterRow}>
          <Text style={styles.filterTitle}>Browse by focus</Text>
          <ScrollView
            horizontal
            contentContainerStyle={styles.categoryList}
            showsHorizontalScrollIndicator={false}
          >
            {categories.map((category) => {
              const selected = activeCategory === category;
              return (
                <TouchableOpacity
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  key={category}
                  onPress={() => setActiveCategory(category)}
                  style={[
                    styles.categoryChip,
                    selected && styles.categoryChipSelected,
                  ]}
                >
                  <Text
                    style={[
                      styles.categoryText,
                      selected && styles.categoryTextSelected,
                    ]}
                  >
                    {category}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        <View style={styles.resultsHeader}>
          <View>
            <Text style={styles.resultsTitle}>
              {activeCategory === "All" ? "All courses" : activeCategory}
            </Text>
            {!loading && !errorMessage ? (
              <Text style={styles.resultsSubtitle}>
                {visibleCourses.length}{" "}
                {visibleCourses.length === 1 ? "course" : "courses"} to explore
              </Text>
            ) : null}
          </View>
          <TouchableOpacity
            accessibilityRole="button"
            onPress={() => {
              setActiveCategory("All");
              setSearch("");
            }}
            style={styles.resetButton}
          >
            <Feather name="rotate-ccw" size={13} color="#665C75" />
            <Text style={styles.resetText}>Reset filters</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <View style={styles.loadingPanel}>
            <ActivityIndicator color="#654BC0" />
            <Text style={styles.loadingText}>Finding courses for you…</Text>
          </View>
        ) : errorMessage ? (
          <View style={styles.messagePanel}>
            <Ionicons name="cloud-offline-outline" size={27} color="#A14A43" />
            <Text accessibilityRole="alert" style={styles.errorText}>
              {errorMessage}
            </Text>
            <TouchableOpacity
              accessibilityRole="button"
              onPress={() => void loadCatalog()}
              style={styles.primaryButton}
            >
              <Text style={styles.primaryButtonText}>Try again</Text>
            </TouchableOpacity>
          </View>
        ) : visibleCourses.length ? (
          <View
            style={[
              styles.courseGrid,
              { justifyContent: columns === 1 ? "center" : "flex-start" },
            ]}
          >
            {visibleCourses.map((course) => (
              <TouchableOpacity
                accessibilityRole="button"
                key={String(course._id)}
                onPress={() => openCourse(course)}
                style={[
                  styles.courseCard,
                  columns === 1
                    ? { maxWidth: 620, width: "100%" }
                    : { width: `${100 / columns - 1.4}%` },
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
                  <View style={styles.imageLabel}>
                    <Text style={styles.imageLabelText}>
                      {course.level || "ALL LEVELS"}
                    </Text>
                  </View>
                  {course.ratings ? (
                    <View style={styles.ratingBadge}>
                      <Ionicons name="star" size={12} color="#E5C56A" />
                      <Text style={styles.ratingText}>{course.ratings}</Text>
                    </View>
                  ) : null}
                </View>
                <View style={styles.courseBody}>
                  <Text style={styles.courseCategory}>
                    {course.categories?.split(",")[0]?.trim() || "LEARNING PATH"}
                  </Text>
                  <Text numberOfLines={2} style={styles.courseName}>
                    {course.name}
                  </Text>
                  <Text numberOfLines={2} style={styles.courseDescription}>
                    {course.description}
                  </Text>
                  <View style={styles.courseMetaRow}>
                    <View style={styles.metaItem}>
                      <Feather name="play-circle" size={13} color="#837A90" />
                      <Text style={styles.metaText}>
                        {course.courseData?.length ?? 0} lessons
                      </Text>
                    </View>
                    <View style={styles.metaItem}>
                      <Feather name="users" size={13} color="#837A90" />
                      <Text style={styles.metaText}>
                        {course.purchased ?? 0} learners
                      </Text>
                    </View>
                  </View>
                  <View style={styles.courseFooter}>
                    <Text style={styles.price}>
                      {course.price === 0
                        ? "Free"
                        : `${CURRENCY_CODE} ${course.price.toLocaleString()}`}
                    </Text>
                    <View style={styles.detailsLink}>
                      <Text style={styles.detailsText}>View course</Text>
                      <Feather name="arrow-up-right" size={14} color="#5A40B0" />
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        ) : (
          <View style={styles.messagePanel}>
            <View style={styles.emptyIcon}>
              <Ionicons name="search-outline" size={23} color="#654BC0" />
            </View>
            <Text style={styles.emptyTitle}>
              {courses.length
                ? "No courses match your filters"
                : "There are no courses just yet"}
            </Text>
            <Text style={styles.emptyText}>
              {courses.length
                ? "Try another search or clear the selected category."
                : "New learning paths will appear here when they are published."}
            </Text>
            {courses.length ? (
              <TouchableOpacity
                accessibilityRole="button"
                onPress={() => {
                  setSearch("");
                  setActiveCategory("All");
                }}
                style={styles.primaryButton}
              >
                <Text style={styles.primaryButtonText}>Clear filters</Text>
              </TouchableOpacity>
            ) : null}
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
  pageInner: { maxWidth: 1320, width: "100%" },
  pageInnerMobile: { paddingTop: 48 },
  pageHeader: {
    alignItems: "flex-end",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 22,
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
  headerNote: {
    alignItems: "center",
    backgroundColor: "#FBF5DF",
    borderRadius: 16,
    flexDirection: "row",
    gap: 7,
    marginBottom: 2,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  headerNoteText: { color: "#7A6225", fontSize: 10, fontWeight: "700" },
  searchPanel: {
    backgroundColor: "#FFFFFF",
    borderColor: "#EBE7F1",
    borderRadius: 18,
    borderWidth: 1,
    padding: 15,
  },
  searchPanelMobile: { padding: 12 },
  searchBox: {
    alignItems: "center",
    backgroundColor: "#F8F7FA",
    borderColor: "#EDE9F2",
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: "row",
    gap: 10,
    minHeight: 46,
    paddingHorizontal: 13,
  },
  searchInput: { color: "#2A203D", flex: 1, fontSize: 11, paddingVertical: 10 },
  searchHint: { color: "#9B94A3", fontSize: 9, marginLeft: 4, marginTop: 9 },
  filterRow: { marginTop: 23 },
  filterTitle: { color: "#736A80", fontSize: 10, fontWeight: "800", marginBottom: 10 },
  categoryList: { gap: 8 },
  categoryChip: {
    backgroundColor: "#FFFFFF",
    borderColor: "#E9E5EF",
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  categoryChipSelected: { backgroundColor: "#5A40B0", borderColor: "#5A40B0" },
  categoryText: { color: "#756D81", fontSize: 10, fontWeight: "700" },
  categoryTextSelected: { color: "#FFFFFF" },
  resultsHeader: {
    alignItems: "flex-end",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 15,
    marginTop: 26,
  },
  resultsTitle: { color: "#2A203D", fontSize: 17, fontWeight: "900" },
  resultsSubtitle: { color: "#938B9B", fontSize: 10, marginTop: 4 },
  resetButton: { alignItems: "center", flexDirection: "row", gap: 6, padding: 5 },
  resetText: { color: "#756D81", fontSize: 10, fontWeight: "700" },
  loadingPanel: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderColor: "#EBE7F1",
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: "row",
    gap: 11,
    padding: 22,
  },
  loadingText: { color: "#837B8F", fontSize: 11 },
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
  imageLabel: {
    backgroundColor: "rgba(36,26,58,0.82)",
    borderRadius: 12,
    left: 12,
    paddingHorizontal: 9,
    paddingVertical: 6,
    position: "absolute",
    top: 12,
  },
  imageLabelText: {
    color: "#FFFFFF",
    fontSize: 8,
    fontWeight: "900",
    letterSpacing: 0.6,
  },
  ratingBadge: {
    alignItems: "center",
    backgroundColor: "rgba(36,26,58,0.82)",
    borderRadius: 12,
    flexDirection: "row",
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 6,
    position: "absolute",
    right: 12,
    top: 12,
  },
  ratingText: { color: "#FFFFFF", fontSize: 9, fontWeight: "800" },
  courseBody: { padding: 15 },
  courseCategory: {
    color: "#987B36",
    fontSize: 8,
    fontWeight: "900",
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  courseName: {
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
  courseMetaRow: {
    borderBottomColor: "#F0EDF3",
    borderBottomWidth: 1,
    flexDirection: "row",
    gap: 16,
    marginTop: 14,
    paddingBottom: 12,
  },
  metaItem: { alignItems: "center", flexDirection: "row", gap: 5 },
  metaText: { color: "#8C8496", fontSize: 9 },
  courseFooter: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 12,
  },
  price: { color: "#302542", fontSize: 13, fontWeight: "900" },
  detailsLink: { alignItems: "center", flexDirection: "row", gap: 5 },
  detailsText: { color: "#5A40B0", fontSize: 10, fontWeight: "900" },
  messagePanel: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderColor: "#EBE7F1",
    borderRadius: 17,
    borderWidth: 1,
    padding: 28,
  },
  errorText: {
    color: "#9E352E",
    fontSize: 11,
    marginTop: 10,
    textAlign: "center",
  },
  primaryButton: {
    backgroundColor: "#5A40B0",
    borderRadius: 10,
    marginTop: 14,
    paddingHorizontal: 15,
    paddingVertical: 9,
  },
  primaryButtonText: { color: "#FFFFFF", fontSize: 10, fontWeight: "800" },
  emptyIcon: {
    alignItems: "center",
    backgroundColor: "#F0EBFC",
    borderRadius: 15,
    height: 45,
    justifyContent: "center",
    width: 45,
  },
  emptyTitle: {
    color: "#2A203D",
    fontSize: 13,
    fontWeight: "800",
    marginTop: 12,
  },
  emptyText: { color: "#837B8F", fontSize: 10, marginTop: 6, textAlign: "center" },
});
