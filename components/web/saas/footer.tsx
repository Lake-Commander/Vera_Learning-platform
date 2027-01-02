import { ArrowUpRight, Mail } from "lucide-react-native";
import { router, type Href } from "expo-router";
import { Image, Pressable, Text, View } from "react-native";

const columns: { title: string; links: { label: string; href: Href }[] }[] = [
  {
    title: "Platform",
    links: [
      { label: "AI Courses", href: "/courses" },
      { label: "Exam Prep", href: "/exam-prep" },
      { label: "Interview Prep", href: "/interview-prep" },
      { label: "Career Prep", href: "/career-prep" },
      { label: "Personalization", href: "/personalization" },
      { label: "Organizations", href: "/organizations" },
    ],
  },
  {
    title: "Explore",
    links: [
      { label: "Pricing", href: "/pricing" },
      { label: "Campaigns", href: "/campaigns" },
      { label: "Blog & Insights", href: "/blog" },
      { label: "Community", href: "/community" },
      { label: "FAQ", href: "/faq" },
    ],
  },
  {
    title: "Get started",
    links: [
      { label: "Log In", href: "/login" },
      { label: "Create an account", href: "/signup" },
      { label: "Organization demo", href: "/organizations" },
    ],
  },
];

export function SiteFooter() {
  return (
    <View className="mt-24 border-t border-white/10 bg-[#080B12]">
      <View className="mx-auto w-full max-w-[1280px] px-5 py-14 md:px-8">
        <View className="flex-col gap-12 md:flex-row md:justify-between">
          <View className="max-w-[320px]">
            <Pressable
              accessibilityLabel="Fanavera home"
              accessibilityRole="link"
              className="self-start"
              onPress={() => router.push("/")}
            >
              <Image
                accessibilityLabel="Fanavera"
                resizeMode="contain"
                source={require("../../../assets/brand/fanavera-logo-white.png")}
                style={{ height: 38, width: 150 }}
              />
            </Pressable>
            <Text className="mt-4 text-sm leading-6 text-slate-400">
              Build knowledge, confidence, and momentum with learning that moves with you.
            </Text>
            <Pressable
              accessibilityRole="link"
              className="mt-5 flex-row items-center gap-2 self-start rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 hover:border-cyan-300/40 hover:bg-white/[0.08]"
              onPress={() => router.push("/community")}
            >
              <Mail color="#67E8F9" size={15} />
              <Text className="text-xs font-semibold text-slate-200">Join the community</Text>
              <ArrowUpRight color="#94A3B8" size={14} />
            </Pressable>
          </View>
          <View className="flex-1 flex-row flex-wrap gap-y-9 md:justify-end md:gap-x-16">
            {columns.map((column) => (
              <View className="w-[46%] md:w-auto" key={column.title}>
                <Text className="mb-4 text-xs font-extrabold uppercase tracking-[1.7px] text-slate-200">
                  {column.title}
                </Text>
                <View className="gap-3">
                  {column.links.map((link) => (
                    <Pressable
                      accessibilityRole="link"
                      className="self-start hover:translate-x-1"
                      key={link.label}
                      onPress={() => router.push(link.href)}
                    >
                      <Text className="text-sm text-slate-400 hover:text-cyan-200">{link.label}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            ))}
          </View>
        </View>
        <View className="mt-12 flex-col gap-2 border-t border-white/[0.08] pt-5 md:flex-row md:items-center md:justify-between">
          <Text className="text-xs text-slate-500">© {new Date().getFullYear()} Fanavera. Learn forward.</Text>
          <Text className="text-xs text-slate-500">Designed for learners and the teams who support them.</Text>
        </View>
      </View>
    </View>
  );
}
