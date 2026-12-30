import { apiRequest } from "@/utils/api";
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
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { CURRENCY_CODE } from "@/utils/currency";

function openCourse(course: CoursesType) {
  router.push({
    pathname: "/(routes)/course-details",
    params: { item: JSON.stringify(course) },
  });
}

export default function CoursesScreen() {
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

  return (
    <LinearGradient colors={["#F8F6FF", "#F5F4F8"]} style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heading}>
          <Text style={styles.eyebrow}>YOUR NEXT STEP STARTS HERE</Text>
          <Text style={styles.title}>Explore courses</Text>
          <Text style={styles.subtitle}>
            Practical learning for the goals you care about.
          </Text>
        </View>

        <View style={styles.searchBox}>
          <Feather name="search" size={18} color="#827991" />
          <TextInput
            accessibilityLabel="Search courses"
            autoCapitalize="none"
            onChangeText={setSearch}
            placeholder="Search courses, skills, or goals"
            placeholderTextColor="#9B95A5"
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
              <Feather name="x-circle" size={17} color="#9B95A5" />
            </TouchableOpacity>
          ) : null}
        </View>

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

        <View style={styles.resultsHeading}>
          <Text style={styles.resultsTitle}>
            {activeCategory === "All" ? "All courses" : activeCategory}
          </Text>
          {!loading && !errorMessage ? (
            <Text style={styles.resultsCount}>
              {visibleCourses.length} {visibleCourses.length === 1 ? "course" : "courses"}
            </Text>
          ) : null}
        </View>

        {loading ? (
          <ActivityIndicator color="#654BC0" size="large" style={styles.loader} />
        ) : errorMessage ? (
          <View style={styles.messageCard}>
            <Ionicons name="cloud-offline-outline" size={27} color="#9C514B" />
            <Text accessibilityRole="alert" style={styles.errorText}>
              {errorMessage}
            </Text>
            <TouchableOpacity
              accessibilityRole="button"
              onPress={() => void loadCatalog()}
              style={styles.retryButton}
            >
              <Text style={styles.retryText}>Try again</Text>
            </TouchableOpacity>
          </View>
        ) : visibleCourses.length ? (
          <View style={styles.courseList}>
            {visibleCourses.map((course) => (
              <TouchableOpacity
                accessibilityRole="button"
                key={String(course._id)}
                onPress={() => openCourse(course)}
                style={styles.courseCard}
              >
                <Image
                  source={
                    course.thumbnail?.url
                      ? { uri: course.thumbnail.url }
                      : require("@/assets/empty_cart.png")
                  }
                  style={styles.courseImage}
                />
                <View style={styles.courseInfo}>
                  <View style={styles.courseTopline}>
                    <Text numberOfLines={1} style={styles.courseCategory}>
                      {course.categories?.split(",")[0]?.trim() || "COURSE"}
                    </Text>
                    <View style={styles.rating}>
                      <Ionicons name="star" size={12} color="#AD8425" />
                      <Text style={styles.ratingText}>
                        {course.ratings ?? "New"}
                      </Text>
                    </View>
                  </View>
                  <Text numberOfLines={2} style={styles.courseName}>
                    {course.name}
                  </Text>
                  <Text numberOfLines={2} style={styles.courseDescription}>
                    {course.description}
                  </Text>
                  <View style={styles.courseFooter}>
                    <View style={styles.lessonMeta}>
                      <Feather name="play-circle" size={13} color="#7C718D" />
                      <Text style={styles.lessonText}>
                        {course.courseData?.length ?? 0} lessons
                      </Text>
                    </View>
                    <Text style={styles.coursePrice}>
                      {course.price === 0
                        ? "Free"
                        : `${CURRENCY_CODE} ${course.price.toLocaleString()}`}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        ) : (
          <View style={styles.messageCard}>
            <View style={styles.emptyIcon}>
              <Ionicons name="search-outline" size={24} color="#654BC0" />
            </View>
            <Text style={styles.emptyTitle}>
              {courses.length
                ? "No courses match that search"
                : "Courses are on their way"}
            </Text>
            <Text style={styles.emptyText}>
              {courses.length
                ? "Try another keyword or choose a different category."
                : "Published courses will show up here when they are ready."}
            </Text>
            {search ? (
              <TouchableOpacity
                accessibilityRole="button"
                onPress={() => {
                  setSearch("");
                  setActiveCategory("All");
                }}
                style={styles.retryButton}
              >
                <Text style={styles.retryText}>Clear filters</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        )}
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 32 },
  heading: { marginBottom: 17 },
  eyebrow: {
    color: "#8C7DB5",
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1.2,
  },
  title: {
    color: "#241A3A",
    fontSize: 27,
    fontWeight: "900",
    letterSpacing: -0.5,
    marginTop: 6,
  },
  subtitle: { color: "#7A7384", fontSize: 12, marginTop: 5 },
  searchBox: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderColor: "#EBE7F1",
    borderRadius: 15,
    borderWidth: 1,
    flexDirection: "row",
    gap: 10,
    minHeight: 50,
    paddingHorizontal: 14,
  },
  searchInput: { color: "#241A3A", flex: 1, fontSize: 12, paddingVertical: 11 },
  categoryList: { gap: 8, paddingVertical: 16 },
  categoryChip: {
    backgroundColor: "#FFFFFF",
    borderColor: "#EBE7F1",
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  categoryChipSelected: { backgroundColor: "#5A40B0", borderColor: "#5A40B0" },
  categoryText: { color: "#6F687A", fontSize: 11, fontWeight: "700" },
  categoryTextSelected: { color: "#FFFFFF" },
  resultsHeading: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 11,
  },
  resultsTitle: { color: "#241A3A", fontSize: 16, fontWeight: "800" },
  resultsCount: { color: "#8D8696", fontSize: 10, fontWeight: "600" },
  loader: { marginTop: 42 },
  courseList: { gap: 12 },
  courseCard: {
    backgroundColor: "#FFFFFF",
    borderColor: "#EEEAF4",
    borderRadius: 17,
    borderWidth: 1,
    flexDirection: "row",
    minHeight: 137,
    overflow: "hidden",
    padding: 9,
  },
  courseImage: {
    backgroundColor: "#E9E3F4",
    borderRadius: 12,
    height: 118,
    width: 105,
  },
  courseInfo: { flex: 1, justifyContent: "center", marginLeft: 12, minWidth: 0 },
  courseTopline: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  courseCategory: {
    color: "#957938",
    flex: 1,
    fontSize: 8,
    fontWeight: "900",
    letterSpacing: 0.8,
  },
  rating: { alignItems: "center", flexDirection: "row", gap: 3, marginLeft: 5 },
  ratingText: { color: "#6D6578", fontSize: 9, fontWeight: "700" },
  courseName: {
    color: "#241A3A",
    fontSize: 12,
    fontWeight: "800",
    lineHeight: 16,
    marginTop: 6,
  },
  courseDescription: {
    color: "#7D7687",
    fontSize: 9,
    lineHeight: 13,
    marginTop: 4,
  },
  courseFooter: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 9,
  },
  lessonMeta: { alignItems: "center", flexDirection: "row", gap: 4 },
  lessonText: { color: "#827A8C", fontSize: 9 },
  coursePrice: { color: "#5A40B0", fontSize: 11, fontWeight: "900" },
  messageCard: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderColor: "#EEEAF4",
    borderRadius: 18,
    borderWidth: 1,
    marginTop: 8,
    padding: 23,
  },
  errorText: {
    color: "#9E352E",
    fontSize: 12,
    marginTop: 10,
    textAlign: "center",
  },
  retryButton: {
    backgroundColor: "#5A40B0",
    borderRadius: 11,
    marginTop: 13,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  retryText: { color: "#FFFFFF", fontSize: 11, fontWeight: "800" },
  emptyIcon: {
    alignItems: "center",
    backgroundColor: "#F0EBFC",
    borderRadius: 16,
    height: 48,
    justifyContent: "center",
    width: 48,
  },
  emptyTitle: {
    color: "#241A3A",
    fontSize: 14,
    fontWeight: "800",
    marginTop: 12,
    textAlign: "center",
  },
  emptyText: {
    color: "#7D7687",
    fontSize: 11,
    lineHeight: 17,
    marginTop: 6,
    textAlign: "center",
  },
});
