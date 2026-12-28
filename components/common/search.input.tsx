import {
  View,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  FlatList,
  Text,
  Image,
  ActivityIndicator,
} from "react-native";
import { useFonts, Nunito_700Bold } from "@expo-google-fonts/nunito";
import { AntDesign } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { apiRequest } from "@/utils/api";
import { router } from "expo-router";
import CourseCard from "../cards/course.card";
import { widthPercentageToDP } from "react-native-responsive-screen";

export default function SearchInput({ homeScreen }: { homeScreen?: boolean }) {
  const [value, setValue] = useState("");
  const [courses, setcourses] = useState<CoursesType[]>([]);
  const [filteredCourses, setFilteredCourses] = useState<CoursesType[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let active = true;
    void apiRequest<{ courses: CoursesType[] }>("/get-courses")
      .then((res) => {
        if (!active) return;
        setcourses(res.courses);
        if (!homeScreen) setFilteredCourses(res.courses);
      })
      .catch((error: unknown) => {
        console.error("Unable to load courses for search:", error);
        if (active) {
          setErrorMessage(
            error instanceof Error ? error.message : "Unable to load courses."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [homeScreen]);

  useEffect(() => {
    if (homeScreen && value.trim() === "") {
      setFilteredCourses([]);
    } else if (value.trim()) {
      const filtered = courses.filter((course: CoursesType) =>
        course.name.toLowerCase().includes(value.trim().toLowerCase())
      );
      setFilteredCourses(filtered);
    } else if (!homeScreen) {
      setFilteredCourses(courses);
    }
  }, [value, courses]);

  let [fontsLoaded, fontError] = useFonts({
    Nunito_700Bold,
  });

  if (!fontsLoaded && !fontError) {
    return null;
  }

  const renderCourseItem = (item: CoursesType) => (
    <TouchableOpacity
      style={{
        backgroundColor: "#fff",
        padding: 10,
        width: widthPercentageToDP("90%"),
        marginLeft: "1.5%",
        flexDirection: "row",
      }}
      onPress={() =>
        router.push({
          pathname: "/(routes)/course-details",
          params: { item: JSON.stringify(item) },
        })
      }
    >
      <Image
        source={
          item?.thumbnail?.url
            ? { uri: item.thumbnail.url }
            : require("@/assets/empty_cart.png")
        }
        style={{ width: 60, height: 60, borderRadius: 10 }}
      />
      <Text
        style={{
          fontSize: 14,
          paddingLeft: 10,
          width: widthPercentageToDP("75%"),
        }}
      >
        {item.name}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View>
      <View style={styles.filteringContainer}>
        <View style={styles.searchContainer}>
          <TextInput
            style={[styles.input, { fontFamily: "Nunito_700Bold" }]}
            placeholder="Search"
            value={value}
            onChangeText={setValue}
            placeholderTextColor="#8A8A8A"
          />
          <TouchableOpacity
            style={styles.searchIconContainer}
            onPress={() => router.push("/(tabs)/search")}
          >
            <AntDesign name="search" size={20} color={"#fff"} />
          </TouchableOpacity>
        </View>
      </View>
      {!homeScreen ? (
        <FlatList
          contentContainerStyle={{ paddingHorizontal: 10 }}
          data={filteredCourses}
          keyExtractor={(item) => String(item._id)}
          renderItem={({ item }) => <CourseCard item={item} />}
          ListEmptyComponent={
            loading ? (
              <ActivityIndicator color="#2467EC" style={{ marginTop: 24 }} />
            ) : (
              <Text style={styles.emptyText}>
                {errorMessage ||
                  (courses.length === 0
                    ? "No courses have been published yet."
                    : "No courses match your search.")}
              </Text>
            )
          }
        />
      ) : value.trim() ? (
        <View style={{ paddingHorizontal: 10 }}>
          {filteredCourses.slice(0, 5).map((item) => renderCourseItem(item))}
          {!loading && filteredCourses.length === 0 ? (
            <Text style={styles.emptyText}>
              {errorMessage ||
                (courses.length === 0
                  ? "No courses have been published yet."
                  : "No courses match your search.")}
            </Text>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

export const styles = StyleSheet.create({
  filteringContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginHorizontal: 16,
  },

  searchContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",
    borderRadius: 5,
    paddingHorizontal: 10,
    marginRight: 10,
  },

  searchIconContainer: {
    width: 36,
    height: 36,
    backgroundColor: "#2467EC",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 4,
  },

  input: {
    flex: 1,
    fontSize: 14,
    color: "black",
    paddingVertical: 10,
    width: 271,
    height: 48,
  },
  emptyText: {
    color: "#575757",
    fontSize: 16,
    paddingTop: 32,
    textAlign: "center",
  },
});
