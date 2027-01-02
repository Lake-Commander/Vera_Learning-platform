import {
  ArrowUpRight,
  BookOpen,
  BrainCircuit,
  BriefcaseBusiness,
  Building2,
  ChevronDown,
  GraduationCap,
  Menu,
  Mic,
  type LucideIcon,
  X,
} from "lucide-react-native";
import { router, type Href } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Image,
  Modal,
  Pressable,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { SiteButton } from "./controls";

const platformLinks: {
  title: string;
  detail: string;
  href: Href;
  icon: LucideIcon;
  color: string;
}[] = [
  {
    title: "AI-Powered LMS & Courses",
    detail: "Bring courses, lessons, and practice into one learning space.",
    href: "/courses",
    icon: BookOpen,
    color: "#22D3EE",
  },
  {
    title: "Gamified Exam Prep",
    detail: "Adaptive practice with streaks, XP, badges, and review.",
    href: "/exam-prep",
    icon: GraduationCap,
    color: "#A78BFA",
  },
  {
    title: "AI Interview Prep",
    detail: "Rehearse answers and get structured feedback.",
    href: "/interview-prep",
    icon: Mic,
    color: "#34D399",
  },
  {
    title: "Career Prep & Roadmaps",
    detail: "Connect skills and milestones to your next role.",
    href: "/career-prep",
    icon: BriefcaseBusiness,
    color: "#FBBF24",
  },
  {
    title: "Personalization Engine",
    detail: "Let learning signals shape the next useful activity.",
    href: "/personalization",
    icon: BrainCircuit,
    color: "#818CF8",
  },
  {
    title: "Organizations",
    detail: "Run branded workspaces, cohorts, and analytics.",
    href: "/organizations",
    icon: Building2,
    color: "#2DD4BF",
  },
];

const topLinks: { title: string; href: Href }[] = [
  { title: "Pricing", href: "/pricing" },
  { title: "Campaigns", href: "/campaigns" },
  { title: "Blog", href: "/blog" },
  { title: "Community", href: "/community" },
  { title: "FAQ", href: "/faq" },
];

export function SiteHeader() {
  const { width } = useWindowDimensions();
  const desktop = width >= 980;
  const [menuOpen, setMenuOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const hoverClose = useRef<ReturnType<typeof setTimeout> | null>(null);
  const menuFade = useRef(new Animated.Value(0)).current;
  const drawerX = useRef(new Animated.Value(-380)).current;
  const drawerFade = useRef(new Animated.Value(0)).current;
  const drawerWidth = Math.min(width * 0.88, 380);

  useEffect(() => {
    if (!menuOpen) return;
    menuFade.setValue(0);
    Animated.timing(menuFade, {
      toValue: 1,
      duration: 170,
      useNativeDriver: true,
    }).start();
  }, [menuFade, menuOpen]);

  useEffect(() => {
    if (!drawerOpen) return;
    drawerX.setValue(-drawerWidth);
    drawerFade.setValue(0);
    Animated.parallel([
      Animated.spring(drawerX, { toValue: 0, speed: 20, bounciness: 2, useNativeDriver: true }),
      Animated.timing(drawerFade, { toValue: 1, duration: 160, useNativeDriver: true }),
    ]).start();
  }, [drawerFade, drawerOpen, drawerWidth, drawerX]);

  useEffect(
    () => () => {
      if (hoverClose.current) clearTimeout(hoverClose.current);
    },
    []
  );

  const openMenu = () => {
    if (hoverClose.current) clearTimeout(hoverClose.current);
    setMenuOpen(true);
  };
  const closeMenuSoon = () => {
    if (hoverClose.current) clearTimeout(hoverClose.current);
    hoverClose.current = setTimeout(() => setMenuOpen(false), 220);
  };
  const navigate = (href: Href) => {
    setMenuOpen(false);
    setDrawerOpen(false);
    router.push(href);
  };
  const closeDrawer = () => {
    Animated.parallel([
      Animated.timing(drawerX, {
        toValue: -drawerWidth,
        duration: 180,
        useNativeDriver: true,
      }),
      Animated.timing(drawerFade, {
        toValue: 0,
        duration: 160,
        useNativeDriver: true,
      }),
    ]).start(({ finished }) => {
      if (finished) setDrawerOpen(false);
    });
  };

  return (
    <View className="relative z-50 border-b border-white/10 bg-[#090D16]/95">
      <View className="mx-auto h-[76px] w-full max-w-[1280px] flex-row items-center justify-between px-4 md:px-8">
        {desktop ? null : (
          <Pressable
            accessibilityLabel={drawerOpen ? "Close navigation" : "Open navigation"}
            accessibilityRole="button"
            className="mr-3 h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05]"
            onPress={() => setDrawerOpen(true)}
          >
            <Menu color="#E2E8F0" size={22} />
          </Pressable>
        )}
        <Pressable
          accessibilityLabel="Fanavera home"
          accessibilityRole="link"
          className="flex-row items-center"
          onPress={() => navigate("/")}
        >
          <Image
            accessibilityLabel="Fanavera"
            resizeMode="contain"
            source={require("../../../assets/brand/fanavera-logo-white.png")}
            style={{ height: 38, width: 150 }}
          />
        </Pressable>
        {desktop ? (
          <View className="flex-1 flex-row items-center justify-center gap-1">
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: menuOpen }}
              className={`flex-row items-center gap-2 rounded-xl px-4 py-3 ${menuOpen ? "bg-white/[0.08]" : "hover:bg-white/[0.06]"}`}
              onHoverIn={openMenu}
              onHoverOut={closeMenuSoon}
              onPress={() => setMenuOpen((open) => !open)}
            >
              <Text className="text-sm font-semibold text-slate-200">Platform</Text>
              <ChevronDown color="#A5B4FC" size={15} />
            </Pressable>
            {topLinks.map((item) => (
              <Pressable
                accessibilityRole="link"
                className="rounded-xl px-3 py-3 hover:bg-white/[0.06]"
                key={item.title}
                onPress={() => navigate(item.href)}
              >
                <Text className="text-sm font-semibold text-slate-300 hover:text-white">{item.title}</Text>
              </Pressable>
            ))}
          </View>
        ) : (
          <View className="flex-1" />
        )}
        <View className="flex-row items-center gap-2">
          {desktop ? (
            <Pressable className="rounded-xl px-3 py-3 hover:bg-white/[0.06]" onPress={() => navigate("/login")}>
              <Text className="text-sm font-semibold text-slate-300">Log In</Text>
            </Pressable>
          ) : null}
          <SiteButton className="min-h-10 rounded-xl px-3 md:px-5" href="/signup">
            {desktop ? "Start Free" : "Start"}
          </SiteButton>
        </View>
      </View>

      {menuOpen && desktop ? (
        <Pressable
          accessible={false}
          className="absolute left-0 right-0 top-[75px] px-5 pt-3"
          onHoverIn={openMenu}
          onHoverOut={closeMenuSoon}
        >
          <Animated.View
            className="mx-auto max-w-[1180px] rounded-3xl border border-white/10 bg-[#111827]/[0.98] p-5 shadow-2xl"
            style={{
              opacity: menuFade,
              transform: [
                {
                  translateY: menuFade.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-8, 0],
                  }),
                },
              ],
            }}
          >
            <View className="flex-row gap-5">
              <View className="flex-1">
                <Text className="mb-3 px-2 text-[10px] font-bold uppercase tracking-[2px] text-indigo-300">
                  Platform
                </Text>
                <View className="flex-row flex-wrap gap-2">
                  {platformLinks.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Pressable
                        accessibilityRole="link"
                        className="w-[48%] flex-row gap-3 rounded-2xl border border-transparent p-3 hover:border-white/10 hover:bg-white/[0.05]"
                        key={item.title}
                        onHoverIn={openMenu}
                        onPress={() => navigate(item.href)}
                      >
                        <View className="h-10 w-10 items-center justify-center rounded-xl bg-white/[0.06]">
                          <Icon color={item.color} size={19} />
                        </View>
                        <View className="flex-1">
                          <Text className="text-sm font-bold text-white">{item.title}</Text>
                          <Text className="mt-1 text-xs leading-5 text-slate-400">{item.detail}</Text>
                        </View>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
              <Pressable
                accessibilityRole="link"
                className="w-[245px] rounded-2xl border border-indigo-400/20 bg-[#151D2E] p-5"
                onHoverIn={openMenu}
                onPress={() => navigate("/organizations")}
              >
                <Building2 color="#67E8F9" size={24} />
                <Text className="mt-4 text-lg font-extrabold text-white">One platform. Every cohort.</Text>
                <Text className="mt-2 text-xs leading-5 text-slate-300">
                  Preview white-label learning spaces, roles, and organization-wide insights.
                </Text>
                <View className="mt-5 flex-row items-center gap-1">
                  <Text className="text-xs font-bold text-cyan-200">Explore organizations</Text>
                  <ArrowUpRight color="#67E8F9" size={14} />
                </View>
              </Pressable>
            </View>
          </Animated.View>
        </Pressable>
      ) : null}

      <Modal
        animationType="none"
        onRequestClose={closeDrawer}
        transparent
        visible={drawerOpen}
      >
        <View className="flex-1 flex-row">
          <Animated.View className="absolute inset-0 bg-black/70" style={{ opacity: drawerFade }}>
            <Pressable accessibilityLabel="Close navigation" className="h-full w-full" onPress={closeDrawer} />
          </Animated.View>
          <Animated.View
            className="h-full border-r border-white/10 bg-[#0D1321] px-5 pb-8 pt-5"
            style={{ transform: [{ translateX: drawerX }], width: drawerWidth }}
          >
            <View className="mb-6 flex-row items-center justify-between">
              <Image
                accessibilityLabel="Fanavera"
                resizeMode="contain"
                source={require("../../../assets/brand/fanavera-logo-white.png")}
                style={{ height: 32, width: 132 }}
              />
              <Pressable accessibilityLabel="Close navigation" onPress={closeDrawer}>
                <X color="#CBD5E1" size={22} />
              </Pressable>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Pressable className="border-b border-white/10 py-3" onPress={() => navigate("/login")}>
                <Text className="text-base font-semibold text-slate-200">Log In</Text>
              </Pressable>
              {topLinks.map((item) => (
                <Pressable className="border-b border-white/10 py-3" key={item.title} onPress={() => navigate(item.href)}>
                  <Text className="text-base font-semibold text-slate-200">{item.title}</Text>
                </Pressable>
              ))}
              <View className="mt-6 rounded-2xl border border-white/10 bg-white/[0.035] p-4">
                <Text className="mb-3 text-[10px] font-bold uppercase tracking-[2px] text-cyan-300">
                  Platform
                </Text>
                <View className="gap-2">
                  {platformLinks.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Pressable
                        accessibilityRole="link"
                        className="flex-row items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.035] p-3"
                        key={item.title}
                        onPress={() => navigate(item.href)}
                      >
                        <Icon color={item.color} size={18} />
                        <Text className="flex-1 text-sm font-semibold text-white">{item.title}</Text>
                        <ArrowUpRight color="#64748B" size={15} />
                      </Pressable>
                    );
                  })}
                </View>
              </View>
              <View className="mt-6">
                <SiteButton className="w-full" href="/signup">
                  Start Free
                </SiteButton>
              </View>
            </ScrollView>
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
}
