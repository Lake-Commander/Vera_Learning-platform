import AsyncStorage from "@react-native-async-storage/async-storage";

function isCourse(value: unknown): value is CoursesType {
  if (typeof value !== "object" || value === null) return false;

  const course = value as Record<string, unknown>;
  const thumbnail = course.thumbnail;
  if (typeof thumbnail !== "object" || thumbnail === null) return false;

  const imageUrl = (thumbnail as Record<string, unknown>).url;
  return (
    (typeof course._id === "string" || typeof course._id === "number") &&
    typeof course.name === "string" &&
    typeof course.price === "number" &&
    Number.isFinite(course.price) &&
    typeof course.level === "string" &&
    (typeof imageUrl === "string" || imageUrl == null)
  );
}

export async function readCartItems(): Promise<CoursesType[]> {
  const storedCart = await AsyncStorage.getItem("cart");
  if (!storedCart) return [];

  const parsedCart: unknown = JSON.parse(storedCart);
  if (!Array.isArray(parsedCart) || !parsedCart.every(isCourse)) {
    throw new Error("Saved cart data is invalid.");
  }

  return parsedCart;
}
