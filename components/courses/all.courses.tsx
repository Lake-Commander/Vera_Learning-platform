import { apiRequest } from "@/utils/api";
import CourseCard from "@/components/cards/course.card";
import { router } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function AllCourses() {
  const [courses, setCourses] = useState<CoursesType[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const loadCourses = useCallback(async () => {
    setLoading(true);
    setErrorMessage("");
    try {
      const response =
        await apiRequest<{ courses: CoursesType[] }>("/get-courses");
      setCourses(response.courses.slice(0, 3));
    } catch (error) {
      console.error("Unable to load home courses:", error);
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to load courses."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCourses();
  }, [loadCourses]);

  return (
    <View style={{ marginHorizontal: 16, marginBottom: 20 }}>
      <View
        style={{
          alignItems: "center",
          flexDirection: "row",
          justifyContent: "space-between",
        }}
      >
        <Text
          style={{
            color: "#17191D",
            fontFamily: "Raleway_700Bold",
            fontSize: 20,
          }}
        >
          Popular courses
        </Text>
        <TouchableOpacity
          accessibilityRole="button"
          onPress={() => router.push("/(tabs)/courses")}
        >
          <Text
            style={{
              color: "#2467EC",
              fontFamily: "Nunito_600SemiBold",
              fontSize: 15,
            }}
          >
            See all
          </Text>
        </TouchableOpacity>
      </View>
      {loading ? (
        <ActivityIndicator color="#2467EC" style={{ marginTop: 24 }} />
      ) : errorMessage ? (
        <View style={{ alignItems: "flex-start", marginTop: 12 }}>
          <Text accessibilityRole="alert" style={{ color: "#B42318" }}>
            {errorMessage}
          </Text>
          <TouchableOpacity
            accessibilityRole="button"
            onPress={() => void loadCourses()}
            style={{
              backgroundColor: "#2467EC",
              borderRadius: 8,
              marginTop: 10,
              paddingHorizontal: 14,
              paddingVertical: 8,
            }}
          >
            <Text style={{ color: "#FFFFFF", fontWeight: "700" }}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : courses.length > 0 ? (
        courses.map((course) => (
          <CourseCard item={course} key={String(course._id)} />
        ))
      ) : (
        <Text style={{ color: "#575757", marginTop: 12 }}>
          No courses have been published yet.
        </Text>
      )}
    </View>
  );
}
