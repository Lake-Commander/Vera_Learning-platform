import CourseCard from "@/components/cards/course.card";
import Loader from "@/components/loader/loader";
import useUser from "@/hooks/auth/useUser";
import { apiRequest } from "@/utils/api";
import { LinearGradient } from "expo-linear-gradient";
import { useEffect, useState } from "react";
import { FlatList } from "react-native";

export default function index() {
  const [courses, setcourses] = useState<CoursesType[]>([]);
  const [loader, setLoader] = useState(false);
  const { loading, user } = useUser();

  useEffect(() => {
    apiRequest<{ courses: CoursesType[] }>("/get-courses")
      .then((res) => {
        const enrolled = res.courses.filter((course) =>
          user?.courses?.some((item: any) => item._id === course._id)
        );
        setcourses(enrolled);
      })
      .catch((error) => console.error(error));
  }, [loader, user]);

  return (
    <>
      {loader || loading ? (
        <Loader />
      ) : (
        <LinearGradient colors={["#E5ECF9", "#F6F7F9"]} style={{ flex: 1 }}>
          <FlatList
            data={courses}
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item._id.toString()}
            renderItem={({ item }) => <CourseCard item={item} />}
          />
        </LinearGradient>
      )}
    </>
  );
}
