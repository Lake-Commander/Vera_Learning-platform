import useUser from "@/hooks/auth/useUser";
import { Feather } from "@expo/vector-icons";
import { Redirect, router, Tabs, usePathname } from "expo-router";
import { useWindowDimensions } from "react-native";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Loader from "@/components/loader/loader";

const navigation = [
  { label: "Overview", icon: "grid" as const, key: "" },
  {
    label: "My courses",
    icon: "play-circle" as const,
    key: "my-courses",
  },
  {
    label: "Explore courses",
    icon: "compass" as const,
    key: "catalog",
  },
  {
    label: "Search",
    icon: "search" as const,
    key: "search",
  },
  {
    label: "My profile",
    icon: "user" as const,
    key: "profile",
  },
];

export default function WebTabsLayout() {
  const { authLoading, session, user } = useUser();
  const { width } = useWindowDimensions();
  const pathname = usePathname();
  const desktop = width >= 980;

  if (authLoading) return <Loader />;
  if (!session) return <Redirect href="/(routes)/onboarding" />;

  const activeKey = navigation.find(({ key }) =>
    key ? pathname.includes(key) : pathname === "/" || pathname.endsWith("/(tabs)")
  )?.key;
  const open = (key: string) => {
    if (key === "my-courses") {
      router.push("/(tabs)/my-courses");
    } else if (key === "catalog") {
      router.push("/(tabs)/catalog");
    } else if (key === "search") {
      router.push("/(tabs)/search");
    } else if (key === "profile") {
      router.push("/(tabs)/profile");
    } else {
      router.push("/(tabs)");
    }
  };

  return (
    <View style={styles.app}>
      {desktop ? (
        <View style={styles.sidebar}>
          <View style={styles.brandBlock}>
            <Image
              accessibilityLabel="Fanavera"
              resizeMode="contain"
              source={require("@/assets/brand/fanavera-logo.png")}
              style={styles.logo}
            />
            <Text style={styles.workspaceLabel}>LEARNING WORKSPACE</Text>
          </View>
          <Text style={styles.navCaption}>YOUR SPACE</Text>
          <View style={styles.navigation}>
            {navigation.map((item) => {
              const selected = item.key === activeKey;
              return (
                <TouchableOpacity
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  key={item.label}
                  onPress={() => open(item.key)}
                  style={[
                    styles.navItem,
                    selected && styles.navItemActive,
                  ]}
                >
                  <Feather
                    name={item.icon}
                    size={17}
                    color={selected ? "#5A40B0" : "#7D748B"}
                  />
                  <Text
                    style={[
                      styles.navLabel,
                      selected && styles.navLabelActive,
                    ]}
                  >
                    {item.label}
                  </Text>
                  {selected ? <View style={styles.activeMarker} /> : null}
                </TouchableOpacity>
              );
            })}
          </View>
          <View style={styles.sidebarBottom}>
            <View style={styles.veraCard}>
              <View style={styles.veraAvatarWrap}>
                <Image
                  source={require("@/assets/homepage/vera-professional.png")}
                  style={styles.veraAvatar}
                />
              </View>
              <Text style={styles.veraTitle}>A little help goes a long way</Text>
              <Text style={styles.veraCopy}>
                Keep showing up. Your next step is closer than you think.
              </Text>
            </View>
            <TouchableOpacity
              accessibilityRole="button"
              onPress={() => router.push("/(tabs)/profile")}
              style={styles.accountRow}
            >
              {user?.avatar?.url ? (
                <Image
                  source={{ uri: user.avatar.url }}
                  style={styles.accountAvatar}
                />
              ) : (
                <View style={styles.accountInitial}>
                  <Text style={styles.accountInitialText}>
                    {user?.name?.trim()?.[0]?.toUpperCase() ?? "F"}
                  </Text>
                </View>
              )}
              <View style={styles.accountText}>
                <Text numberOfLines={1} style={styles.accountName}>
                  {user?.name || "Your account"}
                </Text>
                <Text style={styles.accountCaption}>Learning account</Text>
              </View>
              <Feather name="chevron-right" size={16} color="#8C8498" />
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View style={styles.mobileHeader}>
          <Image
            accessibilityLabel="Fanavera"
            resizeMode="contain"
            source={require("@/assets/brand/fanavera-logo.png")}
            style={styles.mobileLogo}
          />
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Open profile"
            onPress={() => router.push("/(tabs)/profile")}
            style={styles.mobileAvatar}
          >
            {user?.avatar?.url ? (
              <Image
                source={{ uri: user.avatar.url }}
                style={styles.mobileAvatarImage}
              />
            ) : (
              <Text style={styles.accountInitialText}>
                {user?.name?.trim()?.[0]?.toUpperCase() ?? "F"}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      )}
      <View style={styles.main}>
        <Tabs
          screenOptions={{
            headerShown: false,
            tabBarStyle: { display: "none" },
          }}
        >
          <Tabs.Screen name="index" />
          <Tabs.Screen name="search/index" />
          <Tabs.Screen name="catalog/index" />
          <Tabs.Screen name="profile/index" />
          <Tabs.Screen name="my-courses" />
        </Tabs>
      </View>
      {!desktop ? (
        <View style={styles.mobileNavigation}>
          {navigation
            .filter(({ key }) => key !== "my-courses")
            .map((item) => {
              const selected = item.key === activeKey;
              return (
                <TouchableOpacity
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  key={item.label}
                  onPress={() => open(item.key)}
                  style={styles.mobileNavItem}
                >
                  <Feather
                    name={item.icon}
                    size={19}
                    color={selected ? "#5A40B0" : "#8D8698"}
                  />
                  <Text
                    style={[
                      styles.mobileNavLabel,
                      selected && styles.mobileNavLabelActive,
                    ]}
                  >
                    {item.label.replace("Explore ", "").replace("My ", "")}
                  </Text>
                </TouchableOpacity>
              );
            })}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  app: { backgroundColor: "#F7F6FA", flex: 1, flexDirection: "row" },
  sidebar: {
    backgroundColor: "#FFFFFF",
    borderRightColor: "#EEEAF2",
    borderRightWidth: 1,
    justifyContent: "space-between",
    paddingHorizontal: 19,
    paddingTop: 27,
    width: 248,
  },
  brandBlock: { marginBottom: 44 },
  logo: { height: 39, width: 166 },
  workspaceLabel: {
    color: "#92889F",
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1.2,
    marginLeft: 2,
    marginTop: 9,
  },
  navCaption: {
    color: "#AAA3B4",
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1.2,
    marginBottom: 11,
    marginLeft: 9,
  },
  navigation: { gap: 5 },
  navItem: {
    alignItems: "center",
    borderRadius: 12,
    flexDirection: "row",
    gap: 12,
    minHeight: 44,
    paddingHorizontal: 11,
    position: "relative",
  },
  navItemActive: { backgroundColor: "#F1EDFA" },
  navLabel: { color: "#777082", fontSize: 12, fontWeight: "600" },
  navLabelActive: { color: "#4D369A", fontWeight: "800" },
  activeMarker: {
    backgroundColor: "#654BC0",
    borderRadius: 3,
    height: 20,
    position: "absolute",
    right: -19,
    width: 3,
  },
  sidebarBottom: { marginTop: "auto" },
  veraCard: {
    backgroundColor: "#F8F5FF",
    borderColor: "#EEE8FA",
    borderRadius: 17,
    borderWidth: 1,
    marginBottom: 16,
    padding: 14,
  },
  veraAvatarWrap: {
    backgroundColor: "#EEE7FA",
    borderRadius: 20,
    height: 40,
    marginBottom: 10,
    overflow: "hidden",
    width: 40,
  },
  veraAvatar: { height: 40, width: 40 },
  veraTitle: { color: "#32254E", fontSize: 11, fontWeight: "800" },
  veraCopy: { color: "#81778E", fontSize: 10, lineHeight: 15, marginTop: 5 },
  accountRow: {
    alignItems: "center",
    borderTopColor: "#F0EDF3",
    borderTopWidth: 1,
    flexDirection: "row",
    gap: 9,
    paddingBottom: 16,
    paddingTop: 15,
  },
  accountAvatar: { borderRadius: 17, height: 34, width: 34 },
  accountInitial: {
    alignItems: "center",
    backgroundColor: "#EEE8FA",
    borderRadius: 17,
    height: 34,
    justifyContent: "center",
    width: 34,
  },
  accountInitialText: { color: "#523BA0", fontSize: 13, fontWeight: "900" },
  accountText: { flex: 1 },
  accountName: { color: "#342B41", fontSize: 11, fontWeight: "800" },
  accountCaption: { color: "#948D9C", fontSize: 9, marginTop: 3 },
  main: { flex: 1, minWidth: 0 },
  mobileHeader: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderBottomColor: "#EEEAF2",
    borderBottomWidth: 1,
    flexDirection: "row",
    height: 62,
    justifyContent: "space-between",
    left: 0,
    paddingHorizontal: 17,
    position: "absolute",
    right: 0,
    top: 0,
    zIndex: 2,
  },
  mobileLogo: { height: 32, width: 132 },
  mobileAvatar: {
    alignItems: "center",
    backgroundColor: "#EEE8FA",
    borderRadius: 18,
    height: 36,
    justifyContent: "center",
    overflow: "hidden",
    width: 36,
  },
  mobileAvatarImage: { height: 36, width: 36 },
  mobileNavigation: {
    backgroundColor: "#FFFFFF",
    borderTopColor: "#EDE9F2",
    borderTopWidth: 1,
    bottom: 0,
    flexDirection: "row",
    justifyContent: "space-around",
    left: 0,
    paddingBottom: 7,
    paddingTop: 7,
    position: "absolute",
    right: 0,
    zIndex: 3,
  },
  mobileNavItem: { alignItems: "center", flex: 1, gap: 4, paddingVertical: 3 },
  mobileNavLabel: { color: "#8D8698", fontSize: 9, fontWeight: "600" },
  mobileNavLabelActive: { color: "#5A40B0", fontWeight: "800" },
});
