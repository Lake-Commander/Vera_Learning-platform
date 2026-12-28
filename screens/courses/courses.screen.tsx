import { apiRequest } from "@/utils/api";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import CourseCard from "@/components/cards/course.card";

type CourseCategoryResponse = {
  layout: { categories: { title: string }[] };
};

export default function CoursesScreen() {
  const [courses, setCourses] = useState<CoursesType[]>([]);
  const [categories, setCategories] = useState<{ title: string }[]>([]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const loadCatalog = useCallback(async () => {
    setLoading(true);
    setErrorMessage("");
    try {
      const [categoryResponse, courseResponse] = await Promise.all([
        apiRequest<CourseCategoryResponse>("/get-layout/Categories"),
        apiRequest<{ courses: CoursesType[] }>("/get-courses"),
      ]);
      setCategories(categoryResponse.layout.categories);
      setCourses(courseResponse.courses);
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

  const visibleCourses =
    activeCategory === "All"
      ? courses
      : courses.filter((course) =>
          course.categories
            .split(",")
            .some((category) => category.trim() === activeCategory)
        );

  return (
    <LinearGradient colors={["#E5ECF9", "#F6F7F9"]} style={styles.container}>
      <View style={styles.categoryWrapper}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {["All", ...categories.map(({ title }) => title)].map((category) => (
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityState={{ selected: activeCategory === category }}
              key={category}
              onPress={() => setActiveCategory(category)}
              style={[
                styles.categoryButton,
                activeCategory === category && styles.activeCategoryButton,
              ]}
            >
              <Text
                style={[
                  styles.categoryText,
                  activeCategory === category && styles.activeCategoryText,
                ]}
              >
                {category}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
      {loading ? (
        <ActivityIndicator color="#2467EC" size="large" style={styles.loader} />
      ) : (
        <ScrollView contentContainerStyle={styles.courseList}>
          {errorMessage ? (
            <View style={styles.errorBox}>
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
          ) : null}
          {visibleCourses.map((course) => (
            <CourseCard item={course} key={String(course._id)} />
          ))}
          {!errorMessage && visibleCourses.length === 0 ? (
            <Text style={styles.emptyText}>
              {courses.length === 0
                ? "No courses have been published yet."
                : "No courses match this category."}
            </Text>
          ) : null}
        </ScrollView>
      )}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  categoryWrapper: {
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  categoryButton: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    marginRight: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  activeCategoryButton: {
    backgroundColor: "#2467EC",
  },
  categoryText: {
    color: "#17191D",
    fontSize: 15,
    fontWeight: "600",
  },
  activeCategoryText: {
    color: "#FFFFFF",
  },
  loader: {
    marginTop: 40,
  },
  courseList: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  errorBox: {
    alignItems: "center",
    backgroundColor: "#FFF0EF",
    borderRadius: 10,
    marginBottom: 16,
    padding: 14,
  },
  errorText: {
    color: "#B42318",
    textAlign: "center",
  },
  retryButton: {
    backgroundColor: "#2467EC",
    borderRadius: 8,
    marginTop: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  retryText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  emptyText: {
    color: "#575757",
    fontSize: 16,
    paddingTop: 48,
    textAlign: "center",
  },
});
