import Ratings from "@/utils/ratings";
import { FontAwesome } from "@expo/vector-icons";
import { View, Text, Image } from "react-native";

export default function ReviewCard({ item }: { item: ReviewType }) {
  return (
    <View style={{ flexDirection: "row" }}>
      <Image
        style={{ width: 50, height: 50, borderRadius: 100 }}
        source={
          item.user?.avatar?.url
            ? { uri: item.user.avatar.url }
            : require("@/assets/icons/User.png")
        }
      />
      <View style={{ marginHorizontal: 8, flex: 1 }}>
        <View style={{ flex: 1, justifyContent: "space-around" }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
            }}
          >
            <View>
              <Text style={{ fontSize: 18, fontFamily: "Raleway_700Bold" }}>
                {item.user.name}
              </Text>
              <View>
                <Ratings rating={item.rating} />
              </View>
              <Text
                style={{
                  fontSize: 16,
                  paddingVertical: 5,
                  paddingHorizontal: 3,
                }}
              >
                {item.comment}
              </Text>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}
