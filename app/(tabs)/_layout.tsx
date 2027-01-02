import useUser from "@/hooks/auth/useUser";
import { Redirect, Tabs } from "expo-router";
import { Image } from "react-native";
import Loader from "@/components/loader/loader";

export default function TabsLayout() {
  const { authLoading, session } = useUser();
  if (authLoading) return <Loader />;
  if (!session) return <Redirect href="/(routes)/onboarding" />;

  return (
    <Tabs
      screenOptions={({ route }) => {
        const label =
          route.name === "index"
            ? "Home"
            : route.name === "search/index"
              ? "Search"
              : route.name === "catalog/index"
                ? "Courses"
                : "Profile";
        return {
          tabBarIcon: ({ color }) => {
            let iconName;
            if (route.name === "index") {
              iconName = require("@/assets/icons/HouseSimple.png");
            } else if (route.name === "search/index") {
              iconName = require("@/assets/icons/search.png");
            } else if (route.name === "catalog/index") {
              iconName = require("@/assets/icons/BookBookmark.png");
            } else if (route.name === "profile/index") {
              iconName = require("@/assets/icons/User.png");
            }
            return (
              <Image
                style={{ width: 25, height: 25, tintColor: color }}
                source={iconName}
              />
            );
          },
          headerShown: false,
          tabBarShowLabel: true,
          tabBarLabel: label,
          tabBarLabelStyle: { fontSize: 10, fontWeight: "700" },
          tabBarActiveTintColor: "#5A40B0",
          tabBarInactiveTintColor: "#938C9E",
          tabBarStyle: {
            backgroundColor: "#FFFFFF",
            borderTopColor: "#EEEAF2",
            borderTopWidth: 1,
            elevation: 0,
            height: 66,
            paddingBottom: 7,
            paddingTop: 7,
          },
        };
      }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="search/index" />
      <Tabs.Screen name="catalog/index" />
      <Tabs.Screen name="profile/index" />
      <Tabs.Screen name="my-courses" options={{ tabBarButton: () => null }} />
    </Tabs>
  );
}
