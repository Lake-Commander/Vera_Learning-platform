import { LinearGradient } from "expo-linear-gradient";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  BrainCircuit,
  BriefcaseBusiness,
  Building2,
  Check,
  ChevronRight,
  Flame,
  GraduationCap,
  Mic,
  Play,
  Sparkles,
  Target,
  Users,
  Zap,
  type LucideIcon,
} from "lucide-react-native";
import { router, type Href } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Animated, Pressable, Text, View } from "react-native";
import { Container, GlassCard, SafeImage, SectionHeading, SiteButton } from "./ui";
import { unsplash } from "./theme";

const marqueeItems = [
  "Adaptive AI Engine",
  "Gamified Streaks & XP",
  "Exam Prep",
  "AI Mock Interviews",
  "Career Roadmaps",
  "Multi-Tenant Workspaces",
  "White-Label Portals",
  "Cohort Analytics",
];

const products: {
  title: string;
  detail: string;
  href: Href;
  icon: LucideIcon;
  accent: string;
  image: string;
}[] = [
  {
    title: "AI-Powered LMS & Courses",
    detail: "Build a steady learning rhythm with structured courses, practice, and clear next steps.",
    href: "/courses",
    icon: BookOpen,
    accent: "cyan",
    image: unsplash.classroom,
  },
  {
    title: "Gamified Exam Prep",
    detail: "Practice with purpose, earn XP, and keep your streak alive.",
    href: "/exam-prep",
    icon: GraduationCap,
    accent: "violet",
    image: unsplash.learners,
  },
  {
    title: "AI Interview Prep",
    detail: "Build confidence with realistic prompts and useful feedback.",
    href: "/interview-prep",
    icon: Mic,
    accent: "emerald",
    image: unsplash.interview,
  },
  {
    title: "Career Prep & Roadmaps",
    detail: "Turn a career goal into practical skills and milestones.",
    href: "/career-prep",
    icon: BriefcaseBusiness,
    accent: "amber",
    image: unsplash.notes,
  },
  {
    title: "Personalization Engine",
    detail: "Focus practice on the topics that need your attention next.",
    href: "/personalization",
    icon: BrainCircuit,
    accent: "indigo",
    image: unsplash.workspace,
  },
];

const accentClass: Record<string, string> = {
  cyan: "text-cyan-300 bg-cyan-400/10",
  violet: "text-violet-300 bg-violet-400/10",
  emerald: "text-emerald-300 bg-emerald-400/10",
  amber: "text-amber-300 bg-amber-400/10",
  indigo: "text-indigo-300 bg-indigo-400/10",
};

const previewContent = {
  quiz: {
    label: "Adaptive Quiz",
    title: "Nice work. Let’s reinforce the concept.",
    copy: "You’ve improved on ratios. Your next set adds one new challenge while revisiting a tricky step.",
    tag: "Concept mastery +12%",
    icon: Target,
  },
  interview: {
    label: "Interview Coach",
    title: "Your example has a strong outcome.",
    copy: "Make the situation more specific, then connect your action to the result in one clear sentence.",
    tag: "Answer clarity: strong",
    icon: Mic,
  },
  career: {
    label: "Career Path",
    title: "Your next milestone is in reach.",
    copy: "Complete the data storytelling module, then add a small portfolio project to demonstrate the skill.",
    tag: "Next milestone: 2 steps",
    icon: BriefcaseBusiness,
  },
};

type PreviewKey = keyof typeof previewContent;

export default function SaaSHome() {
  const [audience, setAudience] = useState<"learner" | "organization">("learner");
  const [previewTab, setPreviewTab] = useState<PreviewKey>("quiz");
  const [tenant, setTenant] = useState<"Acme Academy" | "UniHub">("Acme Academy");
  const marqueeX = useRef(new Animated.Value(0)).current;
  const previewFade = useRef(new Animated.Value(1)).current;
  const selectedPreview = previewContent[previewTab];
  const PreviewIcon = selectedPreview.icon;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(marqueeX, {
        toValue: -1920,
        duration: 23000,
        useNativeDriver: true,
      })
    );
    loop.start();
    return () => loop.stop();
  }, [marqueeX]);

  useEffect(() => {
    previewFade.setValue(0);
    Animated.timing(previewFade, {
      toValue: 1,
      duration: 220,
      useNativeDriver: true,
    }).start();
  }, [previewFade, previewTab]);

  const audienceContent =
    audience === "learner"
      ? {
          eyebrow: "Learning that keeps up with you",
          title: "Turn your next goal into your next win.",
          detail:
            "Learn new skills, prepare for exams, and build career confidence with a platform that adapts to your progress.",
          action: "Start learning free",
          href: "/signup" as Href,
        }
      : {
          eyebrow: "A learning platform for your organization",
          title: "Bring every cohort into one learning space.",
          detail:
            "Deliver branded learning experiences, support role-based cohorts, and see progress clearly across your organization.",
          action: "Explore organizations",
          href: "/organizations" as Href,
        };

  return (
    <>
      <View className="relative overflow-hidden">
        <LinearGradient
          colors={["rgba(79,70,229,0.22)", "rgba(8,145,178,0.08)", "rgba(9,13,22,0)"]}
          end={{ x: 1, y: 1 }}
          start={{ x: 0.1, y: 0 }}
          style={{ position: "absolute", top: -80, left: 0, right: 0, height: 680 }}
        />
        <View className="absolute -right-20 top-24 h-72 w-72 rounded-full bg-indigo-500/10" />
        <View className="absolute -left-24 top-72 h-64 w-64 rounded-full bg-cyan-500/[0.07]" />
        <Container className="relative flex-col gap-12 py-16 md:flex-row md:items-center md:py-24">
          <View className="flex-1">
            <View className="mb-7 self-start flex-row rounded-full border border-white/10 bg-white/[0.045] p-1">
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: audience === "learner" }}
                className={`rounded-full px-4 py-2 ${audience === "learner" ? "bg-indigo-500 text-white" : ""}`}
                onPress={() => setAudience("learner")}
              >
                <Text className={`text-xs font-bold ${audience === "learner" ? "text-white" : "text-slate-400"}`}>
                  For Learners
                </Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: audience === "organization" }}
                className={`rounded-full px-4 py-2 ${audience === "organization" ? "bg-indigo-500 text-white" : ""}`}
                onPress={() => setAudience("organization")}
              >
                <Text className={`text-xs font-bold ${audience === "organization" ? "text-white" : "text-slate-400"}`}>
                  For Organizations
                </Text>
              </Pressable>
            </View>
            <View className="mb-5 flex-row items-center gap-2">
              <Sparkles color="#67E8F9" size={16} />
              <Text className="text-xs font-bold uppercase tracking-[2px] text-cyan-200">
                {audienceContent.eyebrow}
              </Text>
            </View>
            <Text className="max-w-[720px] text-5xl font-extrabold leading-[1.05] tracking-tight text-white md:text-7xl">
              {audienceContent.title}
            </Text>
            <Text className="mt-6 max-w-[620px] text-base leading-7 text-slate-300 md:text-lg">
              {audienceContent.detail}
            </Text>
            <View className="mt-8 flex-row flex-wrap items-center gap-3">
              <SiteButton href={audienceContent.href}>{audienceContent.action}</SiteButton>
              <SiteButton href="/courses" variant="secondary">
                <View className="flex-row items-center gap-2">
                  <Play color="#E2E8F0" size={14} fill="#E2E8F0" />
                  <Text className="text-sm font-bold text-white">Explore the platform</Text>
                </View>
              </SiteButton>
            </View>
            <View className="mt-7 flex-row items-center gap-2">
              <Text className="text-xs text-slate-400">Start for free. Build your momentum at your pace.</Text>
            </View>
          </View>

          <View className="relative w-full md:w-[46%]">
            <LinearGradient
              colors={["rgba(99,102,241,0.28)", "rgba(6,182,212,0.14)", "rgba(9,13,22,0)"]}
              style={{ position: "absolute", top: -30, left: -30, right: -30, bottom: -30, borderRadius: 40 }}
            />
            <GlassCard className="animate-float-soft relative overflow-hidden rounded-[28px] border-white/[0.14] bg-[#0F172A]/90 p-5 shadow-2xl md:p-7">
              <View className="mb-6 flex-row items-center justify-between">
                <View>
                  <Text className="text-xs font-bold uppercase tracking-[1.5px] text-slate-500">Your learning pulse</Text>
                  <Text className="mt-1 text-lg font-extrabold text-white">Weekly momentum</Text>
                </View>
                <View className="h-10 w-10 items-center justify-center rounded-xl bg-indigo-400/15">
                  <Zap color="#A5B4FC" size={19} />
                </View>
              </View>
              <View className="flex-row gap-3">
                <View className="flex-1 rounded-2xl border border-white/[0.08] bg-white/[0.035] p-4">
                  <View className="flex-row items-center gap-2">
                    <Flame color="#FBBF24" size={17} />
                    <Text className="text-xs font-semibold text-slate-400">Streak</Text>
                  </View>
                  <Text className="mt-3 text-3xl font-extrabold text-white">7 days</Text>
                  <Text className="mt-1 text-[11px] text-emerald-300">A week of showing up</Text>
                </View>
                <View className="flex-1 rounded-2xl border border-white/[0.08] bg-white/[0.035] p-4">
                  <View className="flex-row items-center gap-2">
                    <Award color="#A78BFA" size={17} />
                    <Text className="text-xs font-semibold text-slate-400">Earned</Text>
                  </View>
                  <Text className="mt-3 text-3xl font-extrabold text-white">+240 XP</Text>
                  <View className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                    <View className="animate-progress-72 h-full w-[72%] rounded-full bg-gradient-to-r from-indigo-400 to-cyan-300" />
                  </View>
                </View>
              </View>
              <View className="mt-3 rounded-2xl border border-white/[0.08] bg-white/[0.035] p-4">
                <View className="flex-row items-center justify-between">
                  <View className="flex-row items-center gap-2">
                    <BrainCircuit color="#67E8F9" size={17} />
                    <Text className="text-xs font-semibold text-slate-300">AI readiness score</Text>
                  </View>
                  <Text className="text-lg font-extrabold text-white">84%</Text>
                </View>
                <View className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
                  <View className="animate-progress-84 h-full w-[84%] rounded-full bg-cyan-400" />
                </View>
              </View>
              <View className="mt-4 flex-row items-center gap-2 self-start rounded-full border border-indigo-300/20 bg-indigo-400/10 px-3 py-2">
                <Sparkles color="#C4B5FD" size={14} />
                <Text className="text-[11px] font-semibold text-indigo-100">
                  Adaptive Mode: Focusing on Weak Spots
                </Text>
              </View>
              <View className="mt-5 flex-row items-center justify-between border-t border-white/[0.08] pt-4">
                <Text className="text-xs text-slate-500">Sample learner dashboard preview</Text>
                <ArrowDownRight color="#64748B" size={16} />
              </View>
            </GlassCard>
          </View>
        </Container>
      </View>

      <View className="overflow-hidden border-y border-white/[0.07] bg-white/[0.02] py-4">
        <Animated.View
          className="flex-row items-center"
          style={{ transform: [{ translateX: marqueeX }] }}
        >
          {[...marqueeItems, ...marqueeItems, ...marqueeItems].map((item, index) => (
            <View className="w-[240px] flex-row items-center justify-center gap-3" key={`${item}-${index}`}>
              <View className="h-1.5 w-1.5 rounded-full bg-cyan-300" />
              <Text className="whitespace-nowrap text-xs font-bold uppercase tracking-[1.4px] text-slate-400">
                {item}
              </Text>
            </View>
          ))}
        </Animated.View>
      </View>

      <Container className="py-20 md:py-28">
        <SectionHeading
          centered
          detail="Everything you need to build skills, prepare for what’s next, and keep moving forward."
          eyebrow="One connected platform"
          title="Learning that works beyond the lesson."
        />
        <View className="mt-10 flex-row flex-wrap justify-between gap-y-4">
          {products.map((product, index) => {
            const Icon = product.icon;
            return (
              <Pressable
                accessibilityRole="link"
                className={`animate-fade-up w-full overflow-hidden rounded-3xl border border-white/10 bg-[#111827] hover:border-indigo-300/40 hover:bg-[#141D30] ${index === 0 ? "md:w-full" : "md:w-[49%]"} ${["delay-0", "delay-75", "delay-150", "delay-200", "delay-300"][index]}`}
                key={product.title}
                onPress={() => router.push(product.href)}
              >
                <View className="flex-col md:flex-row">
                  <View className={`p-6 ${index === 0 ? "md:w-[53%] md:p-8" : "flex-1"}`}>
                    <View className={`h-11 w-11 items-center justify-center rounded-2xl ${accentClass[product.accent]}`}>
                      <Icon color="#A5B4FC" size={21} />
                    </View>
                    <Text className="mt-5 text-xl font-extrabold text-white">{product.title}</Text>
                    <Text className="mt-2 max-w-md text-sm leading-6 text-slate-400">{product.detail}</Text>
                    <View className="mt-5 flex-row items-center gap-2">
                      <Text className="text-sm font-bold text-cyan-200">Explore product</Text>
                      <ArrowRight color="#67E8F9" size={15} />
                    </View>
                  </View>
                  <SafeImage
                    className={`h-48 w-full md:h-auto ${index === 0 ? "md:flex-1" : "md:h-52"}`}
                    label={product.title}
                    source={product.image}
                  />
                </View>
              </Pressable>
            );
          })}
        </View>
      </Container>

      <View className="border-y border-white/[0.07] bg-[#0D1321]">
        <Container className="py-20 md:py-24">
          <SectionHeading
            centered
            detail="Explore realistic examples of how Fanavera can guide a learner from practice to progress."
            eyebrow="A closer look"
            title="A little preview of what’s possible."
          />
          <GlassCard className="mx-auto mt-10 max-w-4xl overflow-hidden rounded-3xl">
            <View className="flex-row flex-wrap gap-2 border-b border-white/[0.08] p-4">
              {(Object.keys(previewContent) as PreviewKey[]).map((key) => (
                <Pressable
                  accessibilityRole="tab"
                  accessibilityState={{ selected: previewTab === key }}
                  className={`rounded-xl px-4 py-2.5 ${previewTab === key ? "bg-indigo-500/20" : "hover:bg-white/[0.05]"}`}
                  key={key}
                  onPress={() => setPreviewTab(key)}
                >
                  <Text className={`text-xs font-bold ${previewTab === key ? "text-indigo-200" : "text-slate-400"}`}>
                    {previewContent[key].label}
                  </Text>
                </Pressable>
              ))}
            </View>
            <Animated.View
              className="flex-col gap-6 p-6 md:flex-row md:items-center md:p-9"
              style={{ opacity: previewFade }}
            >
              <View className="flex-1">
                <View className="mb-5 flex-row items-center gap-2 self-start rounded-full border border-emerald-300/15 bg-emerald-300/[0.08] px-3 py-2">
                  <PreviewIcon color="#6EE7B7" size={15} />
                  <Text className="text-[11px] font-bold text-emerald-200">{selectedPreview.tag}</Text>
                </View>
                <Text className="text-2xl font-extrabold leading-tight text-white md:text-3xl">
                  {selectedPreview.title}
                </Text>
                <Text className="mt-3 max-w-xl text-sm leading-6 text-slate-400">{selectedPreview.copy}</Text>
                <Pressable
                  className="mt-5 flex-row items-center gap-2 self-start"
                  onPress={() =>
                    router.push(
                      previewTab === "interview" ? "/interview-prep" : previewTab === "career" ? "/career-prep" : "/exam-prep"
                    )
                  }
                >
                  <Text className="text-sm font-bold text-cyan-200">See how it works</Text>
                  <ArrowUpRight color="#67E8F9" size={15} />
                </Pressable>
              </View>
              <View className="w-full rounded-2xl border border-white/[0.08] bg-[#090D16] p-5 md:w-[270px]">
                <Text className="text-[10px] font-bold uppercase tracking-[1.5px] text-slate-500">Today’s practice</Text>
                <View className="mt-4 flex-row items-center justify-between">
                  <Text className="text-sm font-bold text-white">Quick checkpoint</Text>
                  <Text className="text-xs text-emerald-300">+30 XP</Text>
                </View>
                <View className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
                  <View className="animate-progress-72 h-full w-[68%] rounded-full bg-indigo-400" />
                </View>
                <Text className="mt-2 text-[11px] text-slate-500">3 of 5 questions complete</Text>
                <View className="mt-4 flex-row items-center gap-2 rounded-xl border border-cyan-300/10 bg-cyan-300/[0.06] p-3">
                  <Check color="#67E8F9" size={15} />
                  <Text className="text-xs font-semibold text-cyan-100">You’re building consistency</Text>
                </View>
              </View>
            </Animated.View>
          </GlassCard>
        </Container>
      </View>

      <Container className="py-20 md:py-28">
        <View className="flex-col gap-10 md:flex-row md:items-center">
          <View className="flex-1">
            <Text className="text-xs font-bold uppercase tracking-[2px] text-cyan-300">For organizations</Text>
            <Text className="mt-4 text-4xl font-extrabold leading-tight text-white md:text-5xl">
              Your learning space, your way.
            </Text>
            <Text className="mt-4 max-w-xl text-base leading-7 text-slate-400">
              Bring teams and cohorts together in branded workspaces. Set clear roles, organize learning paths, and
              understand progress without losing the human context.
            </Text>
            <View className="mt-6 gap-3">
              {["Branded portals and custom domains", "Role-based cohorts and learning paths", "Clear cohort-level insights"].map(
                (item) => (
                  <View className="flex-row items-center gap-3" key={item}>
                    <View className="h-6 w-6 items-center justify-center rounded-full bg-emerald-400/10">
                      <Check color="#6EE7B7" size={14} />
                    </View>
                    <Text className="text-sm text-slate-300">{item}</Text>
                  </View>
                )
              )}
            </View>
            <View className="mt-7">
              <SiteButton href="/organizations">Explore the organization LMS</SiteButton>
            </View>
          </View>
          <GlassCard className="w-full rounded-3xl p-4 md:w-[48%] md:p-5">
            <View className="flex-row items-center justify-between border-b border-white/[0.08] pb-4">
              <View className="flex-row items-center gap-3">
                <View className="h-10 w-10 items-center justify-center rounded-xl bg-indigo-400/15">
                  <Building2 color="#A5B4FC" size={19} />
                </View>
                <View>
                  <Text className="text-sm font-extrabold text-white">Workspace preview</Text>
                  <Text className="mt-1 text-[11px] text-slate-500">Sample tenant switcher</Text>
                </View>
              </View>
              <Users color="#64748B" size={18} />
            </View>
            <View className="mt-4 flex-row gap-2">
              {(["Acme Academy", "UniHub"] as const).map((item) => (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected: tenant === item }}
                  className={`flex-1 rounded-xl border p-3 ${tenant === item ? "border-indigo-300/30 bg-indigo-400/10" : "border-white/[0.08] bg-white/[0.025]"}`}
                  key={item}
                  onPress={() => setTenant(item)}
                >
                  <Text className={`text-xs font-bold ${tenant === item ? "text-indigo-200" : "text-slate-400"}`}>
                    {item}
                  </Text>
                  <Text className="mt-1 text-[10px] text-slate-600">
                    {item === "Acme Academy" ? "acme.fanavera.com" : "unihub.fanavera.com"}
                  </Text>
                </Pressable>
              ))}
            </View>
            <View className="mt-4 rounded-2xl bg-[#090D16] p-5">
              <View className="flex-row items-center justify-between">
                <View>
                  <Text className="text-xs text-slate-500">{tenant} workspace</Text>
                  <Text className="mt-1 text-lg font-extrabold text-white">Learning overview</Text>
                </View>
                <View className="h-10 w-10 items-center justify-center rounded-xl bg-cyan-400/10">
                  <GraduationCap color="#67E8F9" size={19} />
                </View>
              </View>
              <View className="mt-5 flex-row gap-3">
                {[
                  ["Active learners", "1,284"],
                  ["Course progress", "76%"],
                  ["Cohorts", "18"],
                ].map(([label, value]) => (
                  <View className="flex-1 rounded-xl border border-white/[0.07] bg-white/[0.025] p-3" key={label}>
                    <Text className="text-[10px] text-slate-500">{label}</Text>
                    <Text className="mt-2 text-base font-extrabold text-white">{value}</Text>
                  </View>
                ))}
              </View>
              <Text className="mt-3 text-[10px] text-slate-600">Illustrative organization dashboard preview</Text>
            </View>
          </GlassCard>
        </View>
      </Container>

      <View className="border-y border-white/[0.07] bg-[#0D1321]">
        <Container className="py-20 md:py-24">
          <SectionHeading
            centered
            detail="A simple path from deciding what matters to seeing your progress add up."
            eyebrow="How it works"
            title="Make progress feel practical."
          />
          <View className="mt-9 flex-col gap-4 md:flex-row">
            {[
              {
                num: "01",
                title: "Set your goal or launch your tenant",
                detail: "Choose a learning goal or shape a branded workspace around your organization.",
                icon: Target,
              },
              {
                num: "02",
                title: "Find the next useful step",
                detail: "Use structured content and learning signals to decide where to focus next.",
                icon: BrainCircuit,
              },
              {
                num: "03",
                title: "Build daily mastery",
                detail: "Practice consistently, celebrate progress, and make the next milestone visible.",
                icon: Award,
              },
            ].map((step) => {
              const Icon = step.icon;
              return (
                <GlassCard className="flex-1 rounded-2xl p-6" key={step.num}>
                  <View className="flex-row items-center justify-between">
                    <Text className="text-sm font-extrabold text-indigo-300">{step.num}</Text>
                    <Icon color="#67E8F9" size={20} />
                  </View>
                  <Text className="mt-6 text-lg font-extrabold text-white">{step.title}</Text>
                  <Text className="mt-3 text-sm leading-6 text-slate-400">{step.detail}</Text>
                </GlassCard>
              );
            })}
          </View>
        </Container>
      </View>

      <Container className="py-20 md:py-28">
        <View className="flex-col gap-7 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            detail="Start with the plan that fits your next step. Upgrade when you’re ready for more."
            eyebrow="Clear plans"
            title="Room to grow, at every stage."
          />
          <Pressable
            className="mb-9 flex-row items-center gap-2 self-start rounded-xl px-4 py-3 hover:bg-white/[0.06]"
            onPress={() => router.push("/pricing")}
          >
            <Text className="text-sm font-bold text-cyan-200">Compare all plans</Text>
            <ChevronRight color="#67E8F9" size={16} />
          </Pressable>
        </View>
        <View className="flex-col gap-4 md:flex-row">
          {[
            { title: "Free Learner", price: "$0", copy: "Build a learning habit with core courses and practice." },
            { title: "Pro Learner", price: "$12", copy: "Go deeper with advanced preparation and guided pathways." },
            { title: "Organization", price: "Let's talk", copy: "Create a branded learning experience for your people." },
          ].map((plan, index) => (
            <Pressable
              className={`flex-1 rounded-2xl border p-6 hover:-translate-y-1 ${index === 1 ? "border-indigo-300/30 bg-indigo-500/[0.08]" : "border-white/10 bg-white/[0.035]"}`}
              key={plan.title}
              onPress={() => router.push("/pricing")}
            >
              <Text className="text-sm font-bold text-slate-300">{plan.title}</Text>
              <Text className="mt-4 text-3xl font-extrabold text-white">{plan.price}</Text>
              {plan.price.startsWith("$") ? <Text className="mt-1 text-xs text-slate-500">per month</Text> : null}
              <Text className="mt-4 min-h-12 text-sm leading-6 text-slate-400">{plan.copy}</Text>
              <View className="mt-5 flex-row items-center gap-2">
                <Text className="text-sm font-bold text-cyan-200">View plan</Text>
                <ArrowRight color="#67E8F9" size={15} />
              </View>
            </Pressable>
          ))}
        </View>
      </Container>

      <Container className="pb-20 md:pb-28">
        <LinearGradient
          colors={["#312E81", "#164E63", "#111827"]}
          end={{ x: 1, y: 1 }}
          start={{ x: 0, y: 0 }}
          style={{ borderRadius: 28, overflow: "hidden" }}
        >
          <View className="flex-col gap-7 p-7 md:flex-row md:items-center md:justify-between md:p-12">
            <View className="max-w-2xl">
              <Text className="text-xs font-bold uppercase tracking-[2px] text-cyan-200">Your next chapter starts here</Text>
              <Text className="mt-3 text-3xl font-extrabold text-white md:text-4xl">
                Make learning something you look forward to.
              </Text>
              <Text className="mt-3 text-sm leading-6 text-slate-200">
                Choose a goal, start where you are, and let every small win carry you forward.
              </Text>
            </View>
            <View className="flex-row flex-wrap gap-3">
              <SiteButton href="/signup">Get started free</SiteButton>
              <SiteButton href="/organizations" variant="secondary">
                For organizations
              </SiteButton>
            </View>
          </View>
        </LinearGradient>
      </Container>
    </>
  );
}
