import { LinearGradient } from "expo-linear-gradient";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BarChart3,
  BookOpen,
  Building2,
  Check,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Clock3,
  GraduationCap,
  LockKeyhole,
  MessageCircle,
  Mic,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
  Workflow,
  Zap,
  type LucideIcon,
} from "lucide-react-native";
import { router, useLocalSearchParams, type Href } from "expo-router";
import { useMemo, useState } from "react";
import { Image, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { Container, GlassCard, PageIntro, SafeImage, SectionHeading, SiteButton } from "./ui";
import { unsplash } from "./theme";

type ProductContent = {
  eyebrow: string;
  title: string;
  detail: string;
  image: string;
  points: string[];
  benefits: { title: string; detail: string; icon: LucideIcon }[];
};

const productContent: Record<string, ProductContent> = {
  courses: {
    eyebrow: "AI-powered LMS & courses",
    title: "Turn learning content into a path people can follow.",
    detail:
      "Create structured learning experiences with lessons, practice, and clear progress. Make the next step easier to find for every learner.",
    image: unsplash.classroom,
    points: ["Structured courses and learning paths", "Practice and progress in one place", "A flexible foundation for independent and team learning"],
    benefits: [
      { title: "Organized learning", detail: "Group lessons into paths that make progress easy to understand.", icon: BookOpen },
      { title: "Useful practice", detail: "Help learners apply a concept while it is still fresh.", icon: Target },
      { title: "Visible progress", detail: "Make milestones and completion status clear to learners and teams.", icon: BarChart3 },
    ],
  },
  exam: {
    eyebrow: "Gamified adaptive exam prep",
    title: "Practice with purpose. Keep your momentum.",
    detail:
      "Build a steady exam-prep routine with short practice sessions, topic review, progress markers, streaks, and XP.",
    image: unsplash.learners,
    points: ["Topic-based practice and review", "XP, streaks, and milestone badges", "Adaptive focus based on learning signals"],
    benefits: [
      { title: "Focused sessions", detail: "Use short practice bursts to make preparation fit the day.", icon: Clock3 },
      { title: "Progress you can feel", detail: "Celebrate consistency and milestones without losing sight of mastery.", icon: Award },
      { title: "Practice that adjusts", detail: "Revisit tricky topics and steadily stretch into new challenges.", icon: Workflow },
    ],
  },
  interview: {
    eyebrow: "AI interview prep",
    title: "Show up to the interview ready to tell your story.",
    detail:
      "Practice common interview situations, shape stronger examples, and get clear feedback on how to improve your response.",
    image: unsplash.interview,
    points: ["Role-aware prompts and practice", "Structured feedback on example answers", "Repeatable sessions to grow confidence"],
    benefits: [
      { title: "Practice out loud", detail: "Rehearse your answers in a low-pressure learning environment.", icon: Mic },
      { title: "Actionable feedback", detail: "See where an answer can be clearer, more specific, or better structured.", icon: MessageCircle },
      { title: "Build confidence", detail: "Return to practice and refine your examples over time.", icon: Sparkles },
    ],
  },
  career: {
    eyebrow: "Career prep & roadmaps",
    title: "Make your career goal feel like a series of next steps.",
    detail:
      "Connect your aspirations to practical skills, guided learning, and milestones that help you keep moving forward.",
    image: unsplash.notes,
    points: ["Goal-oriented career roadmaps", "Skill-building milestones and resources", "Progress you can revisit and refine"],
    benefits: [
      { title: "Start with a direction", detail: "Turn a broad goal into milestones that are easier to act on.", icon: Target },
      { title: "Build relevant skills", detail: "Connect learning activities to the capabilities you want to grow.", icon: Zap },
      { title: "Track your journey", detail: "Keep accomplishments and next steps visible in one place.", icon: BarChart3 },
    ],
  },
  personalization: {
    eyebrow: "Adaptive personalization",
    title: "Give every learner a clearer next move.",
    detail:
      "Use transparent learning signals to help prioritize review, suggest practice, and support progress without interrupting the learning flow.",
    image: unsplash.workspace,
    points: ["Deterministic progress and mastery signals", "Review schedules shaped by practice", "Helpful recommendations without AI calls on every screen"],
    benefits: [
      { title: "Understand learning signals", detail: "Use practice results and time-on-task to see where help may be useful.", icon: BarChart3 },
      { title: "Practice at the right time", detail: "Reinforce topics with a deliberate review rhythm.", icon: Clock3 },
      { title: "Keep learners in control", detail: "Make suggested next steps clear, explainable, and easy to follow.", icon: ShieldCheck },
    ],
  },
};

export function ProductPage({ product }: { product: keyof typeof productContent }) {
  const content = productContent[product];
  return (
    <>
      <PageIntro {...content} />
      <Container className="pb-20 md:pb-28">
        <SectionHeading
          detail="Designed to support consistent progress with practical tools, clear feedback, and a helpful sense of direction."
          eyebrow="Built around progress"
          title="A better way to move from intention to action."
        />
        <View className="flex-col gap-4 md:flex-row">
          {content.benefits.map((benefit) => {
            const Icon = benefit.icon;
            return (
              <GlassCard className="flex-1 rounded-2xl p-6" key={benefit.title}>
                <View className="h-11 w-11 items-center justify-center rounded-xl bg-indigo-400/10">
                  <Icon color="#A5B4FC" size={20} />
                </View>
                <Text className="mt-5 text-lg font-extrabold text-white">{benefit.title}</Text>
                <Text className="mt-2 text-sm leading-6 text-slate-400">{benefit.detail}</Text>
              </GlassCard>
            );
          })}
        </View>
      </Container>
      <Container className="pb-20 md:pb-28">
        <GlassCard className="flex-col gap-8 overflow-hidden rounded-3xl p-6 md:flex-row md:items-center md:p-9">
          <View className="flex-1">
            <Text className="text-xs font-bold uppercase tracking-[2px] text-cyan-300">What you can do</Text>
            <View className="mt-5 gap-4">
              {content.points.map((point) => (
                <View className="flex-row items-start gap-3" key={point}>
                  <Check color="#6EE7B7" size={17} />
                  <Text className="flex-1 text-sm leading-6 text-slate-300">{point}</Text>
                </View>
              ))}
            </View>
            <View className="mt-7 flex-row flex-wrap gap-3">
              <SiteButton href="/signup">Start for free</SiteButton>
              <SiteButton href="/pricing" variant="secondary">View pricing</SiteButton>
            </View>
          </View>
          <SafeImage
            className="h-64 w-full rounded-2xl md:h-80 md:flex-1"
            label={content.eyebrow}
            source={content.image}
          />
        </GlassCard>
      </Container>
    </>
  );
}

export function OrganizationsPage() {
  const [tenant, setTenant] = useState<"Acme Academy" | "UniHub">("Acme Academy");
  const organizationFeatures: { title: string; detail: string; icon: LucideIcon }[] = [
    {
      title: "Branded portals",
      detail: "Use your organization’s identity and a custom domain for a familiar learner experience.",
      icon: LockKeyhole,
    },
    {
      title: "Cohorts and roles",
      detail: "Organize groups, define access, and align learning with each audience.",
      icon: Users,
    },
    {
      title: "Progress insights",
      detail: "Review activity and course progress across cohorts with useful analytics.",
      icon: BarChart3,
    },
  ];
  return (
    <>
      <PageIntro
        detail="Give your organization a branded learning home with flexible cohorts, clear roles, and the insights to support progress."
        eyebrow="Multi-tenant LMS for organizations"
        image={unsplash.team}
        title="A learning platform that feels like yours."
      />
      <Container className="pb-20 md:pb-28">
        <View className="flex-col gap-10 md:flex-row md:items-start">
          <View className="flex-1">
            <SectionHeading
              detail="One platform foundation, with separate spaces for the people and programs you support."
              eyebrow="Built for teams"
              title="Bring your learning ecosystem together."
            />
            <View className="gap-4">
              {organizationFeatures.map(({ title, detail, icon: FeatureIcon }) => {
                return (
                  <GlassCard className="flex-row gap-4 rounded-2xl p-5" key={title}>
                    <View className="h-10 w-10 items-center justify-center rounded-xl bg-cyan-400/10">
                      <FeatureIcon color="#67E8F9" size={18} />
                    </View>
                    <View className="flex-1">
                      <Text className="text-base font-bold text-white">{title}</Text>
                      <Text className="mt-1 text-sm leading-6 text-slate-400">{detail}</Text>
                    </View>
                  </GlassCard>
                );
              })}
            </View>
          </View>
          <GlassCard className="w-full rounded-3xl p-5 md:mt-14 md:w-[44%]">
            <View className="flex-row items-center justify-between">
              <View>
                <Text className="text-[10px] font-bold uppercase tracking-[1.5px] text-slate-500">Interactive preview</Text>
                <Text className="mt-1 text-lg font-extrabold text-white">Switch workspaces</Text>
              </View>
              <Building2 color="#A5B4FC" size={20} />
            </View>
            <View className="mt-5 gap-2">
              {(["Acme Academy", "UniHub"] as const).map((name) => (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected: tenant === name }}
                  className={`flex-row items-center justify-between rounded-xl border p-4 ${tenant === name ? "border-indigo-300/30 bg-indigo-400/10" : "border-white/[0.08] bg-white/[0.02] hover:bg-white/[0.05]"}`}
                  key={name}
                  onPress={() => setTenant(name)}
                >
                  <View>
                    <Text className="text-sm font-bold text-white">{name}</Text>
                    <Text className="mt-1 text-xs text-slate-500">
                      {name === "Acme Academy" ? "acme.fanavera.com" : "unihub.fanavera.com"}
                    </Text>
                  </View>
                  {tenant === name ? <Check color="#67E8F9" size={17} /> : <ChevronRight color="#64748B" size={17} />}
                </Pressable>
              ))}
            </View>
            <View className="mt-4 rounded-2xl bg-[#090D16] p-5">
              <Text className="text-xs text-slate-500">{tenant} workspace</Text>
              <Text className="mt-1 text-lg font-extrabold text-white">Learning overview</Text>
              <View className="mt-5 flex-row gap-2">
                {[
                  ["Active learners", "1,284"],
                  ["Course progress", "76%"],
                ].map(([label, value]) => (
                  <View className="flex-1 rounded-xl border border-white/[0.07] bg-white/[0.025] p-3" key={label}>
                    <Text className="text-[10px] text-slate-500">{label}</Text>
                    <Text className="mt-2 text-lg font-extrabold text-white">{value}</Text>
                  </View>
                ))}
              </View>
              <Text className="mt-3 text-[10px] text-slate-600">Illustrative tenant dashboard preview</Text>
            </View>
            <View className="mt-4">
              <SiteButton href="/signup">Talk to us about your team</SiteButton>
            </View>
          </GlassCard>
        </View>
      </Container>
    </>
  );
}

export function PricingPage() {
  const [annual, setAnnual] = useState(false);
  const tiers = [
    {
      name: "Free Learner",
      price: "$0",
      annualPrice: "$0",
      desc: "A welcoming start for your learning habit.",
      features: ["Core courses and lessons", "Progress tracking", "Practice sessions", "Community access"],
      cta: "Start free",
      href: "/signup" as Href,
      featured: false,
    },
    {
      name: "Pro Learner",
      price: "$12",
      annualPrice: "$9",
      desc: "More depth for serious learning and preparation.",
      features: ["Everything in Free", "Advanced exam practice", "Interview preparation", "Career roadmaps", "Detailed progress insights"],
      cta: "Choose Pro",
      href: "/signup" as Href,
      featured: true,
    },
    {
      name: "Organization",
      price: "Let's talk",
      annualPrice: "Let's talk",
      desc: "A flexible learning experience for your people.",
      features: ["Branded learning portal", "Cohorts and role-based access", "Organization analytics", "Dedicated onboarding"],
      cta: "Explore organization plans",
      href: "/organizations" as Href,
      featured: false,
    },
  ];
  return (
    <>
      <Container className="py-16 md:py-24">
        <SectionHeading
          centered
          detail="Start with the essentials, then choose the support and structure that suit your goals."
          eyebrow="Pricing"
          title="Plans for every kind of progress."
        />
        <View className="mb-9 mt-6 flex-row items-center justify-center gap-3">
          <Text className={`text-sm ${annual ? "text-slate-500" : "font-bold text-white"}`}>Monthly</Text>
          <Pressable
            accessibilityLabel="Toggle annual billing"
            accessibilityRole="switch"
            accessibilityState={{ checked: annual }}
            className={`h-7 w-12 justify-center rounded-full p-1 ${annual ? "bg-indigo-500" : "bg-slate-700"}`}
            onPress={() => setAnnual((value) => !value)}
          >
            <View className={`h-5 w-5 rounded-full bg-white ${annual ? "self-end" : "self-start"}`} />
          </Pressable>
          <Text className={`text-sm ${annual ? "font-bold text-white" : "text-slate-500"}`}>Annual</Text>
          <View className="rounded-full bg-emerald-400/10 px-2.5 py-1">
            <Text className="text-[10px] font-bold text-emerald-300">Save 25%</Text>
          </View>
        </View>
        <View className="flex-col gap-4 md:flex-row">
          {tiers.map((tier) => (
            <GlassCard
              className={`flex-1 rounded-3xl p-6 md:p-7 ${tier.featured ? "border-indigo-300/40 bg-indigo-500/[0.08]" : ""}`}
              key={tier.name}
            >
              {tier.featured ? (
                <View className="mb-4 self-start rounded-full bg-indigo-400/15 px-3 py-1.5">
                  <Text className="text-[10px] font-extrabold uppercase tracking-wide text-indigo-200">Most popular</Text>
                </View>
              ) : null}
              <Text className="text-lg font-extrabold text-white">{tier.name}</Text>
              <Text className="mt-2 text-sm text-slate-400">{tier.desc}</Text>
              <View className="mt-6 flex-row items-baseline">
                <Text className="text-4xl font-extrabold text-white">{annual ? tier.annualPrice : tier.price}</Text>
                {tier.name !== "Organization" ? <Text className="ml-1 text-xs text-slate-500">/ month</Text> : null}
              </View>
              {annual && tier.name === "Pro Learner" ? (
                <Text className="mt-1 text-xs text-slate-500">Billed annually</Text>
              ) : null}
              <View className="my-6 h-px bg-white/[0.08]" />
              <View className="gap-3">
                {tier.features.map((feature) => (
                  <View className="flex-row items-start gap-2.5" key={feature}>
                    <Check color="#6EE7B7" size={15} />
                    <Text className="flex-1 text-sm text-slate-300">{feature}</Text>
                  </View>
                ))}
              </View>
              <View className="mt-8">
                <SiteButton className="w-full" href={tier.href} variant={tier.featured ? "primary" : "secondary"}>
                  {tier.cta}
                </SiteButton>
              </View>
            </GlassCard>
          ))}
        </View>
        <GlassCard className="mt-8 overflow-hidden rounded-3xl p-5 md:p-7">
          <Text className="text-xl font-extrabold text-white">Compare plan features</Text>
          <Text className="mt-1 text-sm text-slate-400">A quick overview of what each plan is designed to include.</Text>
          <ScrollView className="mt-5" horizontal showsHorizontalScrollIndicator>
            <View className="min-w-[760px]">
              <View className="flex-row border-b border-white/10 py-3">
                <Text className="w-[36%] text-xs font-bold uppercase tracking-wide text-slate-500">Feature</Text>
                <Text className="flex-1 text-center text-xs font-bold text-slate-300">Free</Text>
                <Text className="flex-1 text-center text-xs font-bold text-indigo-200">Pro</Text>
                <Text className="flex-1 text-center text-xs font-bold text-slate-300">Organization</Text>
              </View>
              {[
                ["Core courses", "Included", "Included", "Included"],
                ["Progress tracking", "Core", "Detailed", "Cohort analytics"],
                ["Exam preparation", "Core practice", "Advanced practice", "Cohort programs"],
                ["Interview preparation", "Not included", "Included", "Included"],
                ["Career roadmaps", "Not included", "Included", "Custom pathways"],
                ["Branded workspace", "Not included", "Not included", "Included"],
                ["Cohorts and roles", "Not included", "Not included", "Included"],
                ["Support", "Community", "Priority", "Dedicated onboarding"],
              ].map(([feature, free, pro, organization]) => (
                <View className="flex-row border-b border-white/[0.06] py-3.5" key={feature}>
                  <Text className="w-[36%] text-xs font-semibold text-slate-300">{feature}</Text>
                  <Text className="flex-1 text-center text-xs text-slate-400">{free}</Text>
                  <Text className="flex-1 text-center text-xs text-slate-300">{pro}</Text>
                  <Text className="flex-1 text-center text-xs text-slate-400">{organization}</Text>
                </View>
              ))}
            </View>
          </ScrollView>
          <Text className="mt-4 text-[10px] leading-5 text-slate-600">
            Plan names, prices, and feature availability are editable previews for this product draft.
          </Text>
        </GlassCard>
        <View className="mt-12 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-6">
          <View className="flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <View>
              <Text className="text-lg font-extrabold text-white">Questions before choosing?</Text>
              <Text className="mt-1 text-sm text-slate-400">Visit the FAQ for billing, plans, and organization details.</Text>
            </View>
            <SiteButton href="/faq" variant="secondary">Read pricing FAQs</SiteButton>
          </View>
        </View>
      </Container>
    </>
  );
}

const campaignCards = [
  {
    title: "Seven-day learning streak",
    category: "Consistency",
    description: "Make room for a small daily practice session and keep your learning habit growing.",
    icon: Zap,
    color: "#A5B4FC",
  },
  {
    title: "Career clarity sprint",
    category: "Career",
    description: "Use a series of short prompts to define a direction and identify a next skill to build.",
    icon: Target,
    color: "#67E8F9",
  },
  {
    title: "Exam prep focus week",
    category: "Exam Prep",
    description: "Plan focused topic reviews and check your understanding with quick practice sessions.",
    icon: GraduationCap,
    color: "#6EE7B7",
  },
];

export function CampaignsPage() {
  return (
    <Container className="py-16 md:py-24">
      <SectionHeading
        detail="Join a guided challenge, build a habit, or take the first step toward a new learning goal."
        eyebrow="Campaigns & challenges"
        title="A little structure can spark a lot of momentum."
      />
      <View className="mb-8 flex-row flex-wrap gap-2">
        {["Learning habits", "Exam prep", "Career growth"].map((item) => (
          <View className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-2" key={item}>
            <Text className="text-xs font-semibold text-slate-300">{item}</Text>
          </View>
        ))}
      </View>
      <View className="flex-col gap-4 md:flex-row">
        {campaignCards.map((campaign) => {
          const Icon = campaign.icon;
          return (
            <GlassCard className="flex-1 overflow-hidden rounded-3xl" key={campaign.title}>
              <LinearGradient
                colors={["rgba(99,102,241,0.12)", "rgba(17,24,39,0)"]}
                style={{ height: 8 }}
              />
              <View className="p-6">
                <View className="flex-row items-center justify-between">
                  <View className="h-11 w-11 items-center justify-center rounded-xl bg-white/[0.06]">
                    <Icon color={campaign.color} size={20} />
                  </View>
                  <Text className="rounded-full border border-white/10 px-3 py-1.5 text-[10px] font-bold text-slate-400">
                    {campaign.category}
                  </Text>
                </View>
                <Text className="mt-6 text-xl font-extrabold text-white">{campaign.title}</Text>
                <Text className="mt-2 min-h-14 text-sm leading-6 text-slate-400">{campaign.description}</Text>
                <Pressable
                  className="mt-5 flex-row items-center gap-2 self-start rounded-lg py-2"
                  onPress={() => router.push("/signup")}
                >
                  <Text className="text-sm font-bold text-cyan-200">Join the challenge</Text>
                  <ArrowRight color="#67E8F9" size={15} />
                </Pressable>
              </View>
            </GlassCard>
          );
        })}
      </View>
      <View className="mt-10">
        <SiteButton href="/community">Explore the community</SiteButton>
      </View>
    </Container>
  );
}

const articles = [
  {
    slug: "build-a-study-plan",
    title: "How to make a study plan you can actually keep",
    category: "Learning",
    image: unsplash.notes,
    read: "6 min read",
    intro: "A useful study plan makes it easier to begin, easier to adjust, and easier to notice progress.",
    ideas: ["Choose a small, repeatable time slot.", "Mix focused study with retrieval practice.", "Review the plan weekly and keep what works."],
  },
  {
    slug: "practice-feedback-repeat",
    title: "Practice, feedback, repeat: a calmer way to prepare",
    category: "Exam Prep",
    image: unsplash.learners,
    read: "8 min read",
    intro: "Preparation is more manageable when each practice session gives you a clear signal about what to do next.",
    ideas: ["Work in short sets.", "Review the reasoning behind missed questions.", "Return to difficult topics after a short interval."],
  },
  {
    slug: "interview-preparation",
    title: "Turning interview nerves into useful preparation",
    category: "Career",
    image: unsplash.interview,
    read: "5 min read",
    intro: "Preparation can help you focus on the examples and skills you want an interviewer to remember.",
    ideas: ["Use a clear situation-action-outcome structure.", "Practice with specific examples.", "Leave room to listen and respond naturally."],
  },
  {
    slug: "cohort-learning",
    title: "What good cohort learning looks like",
    category: "Organizations",
    image: unsplash.team,
    read: "7 min read",
    intro: "Cohorts work best when shared goals are paired with enough flexibility for individual progress.",
    ideas: ["Make expectations visible.", "Offer a rhythm for group check-ins.", "Use progress data to support learners, not just report on them."],
  },
  {
    slug: "small-wins",
    title: "Small wins and the science of building momentum",
    category: "Learning",
    image: unsplash.workspace,
    read: "4 min read",
    intro: "Small milestones make progress more tangible and can help turn a one-time effort into a routine.",
    ideas: ["Define a finish line for today.", "Track consistency alongside outcomes.", "Celebrate effort without making the streak the only goal."],
  },
  {
    slug: "useful-next-step",
    title: "Help learners find their next useful step",
    category: "Organizations",
    image: unsplash.classroom,
    read: "6 min read",
    intro: "A strong learning experience reduces uncertainty by making the next action clear and relevant.",
    ideas: ["Keep learning paths understandable.", "Use feedback that leads to an action.", "Give learners options when their goals differ."],
  },
];

export function BlogPage() {
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const categories = ["All", "Learning", "Exam Prep", "Career", "Organizations"];
  const filtered = articles.filter(
    (article) =>
      (category === "All" || article.category === category) &&
      article.title.toLowerCase().includes(search.trim().toLowerCase())
  );
  return (
    <Container className="py-16 md:py-24">
      <SectionHeading
        detail="Ideas, guides, and thoughtful approaches to learning, preparation, and career growth."
        eyebrow="Fanavera insights"
        title="Useful ideas for your next step."
      />
      <View className="mb-7 flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <View className="flex-row flex-wrap gap-2">
          {categories.map((item) => (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: category === item }}
              className={`rounded-full border px-3.5 py-2 ${category === item ? "border-indigo-300/30 bg-indigo-400/10" : "border-white/10 bg-white/[0.025] hover:bg-white/[0.06]"}`}
              key={item}
              onPress={() => setCategory(item)}
            >
              <Text className={`text-xs font-semibold ${category === item ? "text-indigo-200" : "text-slate-400"}`}>
                {item}
              </Text>
            </Pressable>
          ))}
        </View>
        <View className="flex-row items-center gap-2 rounded-xl border border-white/10 bg-white/[0.035] px-3">
          <Search color="#64748B" size={16} />
          <TextInput
            accessibilityLabel="Search articles"
            className="h-11 min-w-[210px] text-sm text-white outline-none"
            onChangeText={setSearch}
            placeholder="Search insights"
            placeholderTextColor="#64748B"
            value={search}
          />
        </View>
      </View>
      <View className="flex-row flex-wrap justify-between gap-y-5">
        {filtered.map((article) => (
          <Pressable
            accessibilityRole="link"
            className="w-full overflow-hidden rounded-2xl border border-white/10 bg-white/[0.035] hover:border-cyan-300/30 hover:bg-white/[0.055] md:w-[32%]"
            key={article.title}
            onPress={() =>
              router.push({
                pathname: "/(web)/blog/[slug]",
                params: { slug: article.slug },
              })
            }
          >
            <SafeImage className="h-48 w-full" label={article.title} source={article.image} />
            <View className="p-5">
              <View className="flex-row items-center justify-between">
                <Text className="text-[10px] font-bold uppercase tracking-wide text-cyan-200">{article.category}</Text>
                <Text className="text-[10px] text-slate-500">{article.read}</Text>
              </View>
              <Text className="mt-3 text-lg font-extrabold leading-snug text-white">{article.title}</Text>
              <View className="mt-4 flex-row items-center gap-2">
                <Text className="text-xs font-bold text-slate-300">Read insight</Text>
                <ArrowUpRight color="#94A3B8" size={14} />
              </View>
            </View>
          </Pressable>
        ))}
      </View>
      {filtered.length === 0 ? (
        <View className="items-center py-16">
          <Text className="text-base font-bold text-white">No insights found</Text>
          <Text className="mt-2 text-sm text-slate-500">Try another topic or category.</Text>
        </View>
      ) : null}
    </Container>
  );
}

export function BlogArticlePage() {
  const { slug } = useLocalSearchParams<{ slug?: string }>();
  const article = articles.find((item) => item.slug === slug);
  if (!article) {
    return (
      <Container className="py-20">
        <Text className="text-xs font-bold uppercase tracking-[2px] text-cyan-300">Fanavera insights</Text>
        <Text className="mt-4 text-3xl font-extrabold text-white">This article could not be found.</Text>
        <Text className="mt-2 text-sm text-slate-400">The link may have changed or the article is unavailable.</Text>
        <View className="mt-6">
          <SiteButton href="/blog" variant="secondary">Back to insights</SiteButton>
        </View>
      </Container>
    );
  }
  return (
    <Container className="py-12 md:py-20">
      <View className="mx-auto w-full max-w-4xl">
        <Pressable className="mb-6 flex-row items-center gap-2 self-start" onPress={() => router.push("/blog")}>
          <ChevronRight color="#67E8F9" size={15} style={{ transform: [{ rotate: "180deg" }] }} />
          <Text className="text-xs font-bold text-cyan-200">All insights</Text>
        </Pressable>
        <Text className="text-xs font-bold uppercase tracking-[2px] text-cyan-300">{article.category}</Text>
        <Text className="mt-4 text-4xl font-extrabold leading-tight text-white md:text-6xl">{article.title}</Text>
        <Text className="mt-4 text-xs text-slate-500">{article.read}</Text>
        <SafeImage className="mt-8 h-64 w-full rounded-3xl md:h-[420px]" label={article.title} source={article.image} />
        <Text className="mt-8 text-lg leading-8 text-slate-200">{article.intro}</Text>
        <Text className="mt-5 text-sm leading-7 text-slate-400">
          Learning rarely moves in a straight line. The most useful approach is one that gives you enough structure to
          start while leaving room to adapt when you learn more about what you need.
        </Text>
        <View className="mt-8 rounded-2xl border border-white/10 bg-white/[0.035] p-6">
          <Text className="text-lg font-extrabold text-white">A few ideas to try</Text>
          <View className="mt-4 gap-3">
            {article.ideas.map((idea) => (
              <View className="flex-row items-start gap-3" key={idea}>
                <Check color="#6EE7B7" size={16} />
                <Text className="flex-1 text-sm leading-6 text-slate-300">{idea}</Text>
              </View>
            ))}
          </View>
        </View>
        <View className="mt-8 flex-row flex-wrap items-center justify-between gap-4">
          <Text className="max-w-xl text-sm leading-6 text-slate-400">Put the idea into practice with a learning path that fits your goal.</Text>
          <SiteButton href="/signup">Start learning</SiteButton>
        </View>
      </View>
    </Container>
  );
}

export function CommunityPage() {
  const people = [
    { name: "Amara", focus: "Exam preparation", seed: "Amara" },
    { name: "Dayo", focus: "Product design", seed: "Dayo" },
    { name: "Mina", focus: "Career transition", seed: "Mina" },
    { name: "Theo", focus: "Data analysis", seed: "Theo" },
  ];
  const communityTiles: { title: string; detail: string; icon: LucideIcon }[] = [
    { title: "Study groups", detail: "Create a small circle around a course or shared goal.", icon: Users },
    { title: "Learning events", detail: "Make time for shared practice, discussions, and live sessions.", icon: CircleHelp },
    { title: "Learner stories", detail: "Share the routines and small wins that helped you progress.", icon: MessageCircle },
  ];
  return (
    <>
      <PageIntro
        detail="Find encouragement, share useful learning routines, and meet people who are working toward their next milestone."
        eyebrow="Fanavera community"
        image={unsplash.team}
        title="Learn better, together."
      />
      <Container className="pb-20 md:pb-28">
        <View className="flex-col gap-5 md:flex-row">
          <GlassCard className="flex-[1.2] rounded-3xl p-6 md:p-8">
            <View className="flex-row items-center justify-between">
              <View>
                <Text className="text-xs font-bold uppercase tracking-[1.5px] text-cyan-300">Weekly momentum</Text>
                <Text className="mt-2 text-2xl font-extrabold text-white">Community leaderboard</Text>
              </View>
              <Award color="#FBBF24" size={23} />
            </View>
            <Text className="mt-2 text-xs text-slate-500">Sample preview, not live learner rankings</Text>
            <View className="mt-5 gap-2">
              {people.map((person, index) => (
                <CommunityLearner key={person.name} person={person} place={index + 1} />
              ))}
            </View>
          </GlassCard>
          <View className="flex-1 gap-5">
            {communityTiles.map(({ title, detail, icon: CardIcon }) => {
              return (
                <GlassCard className="flex-1 flex-row gap-4 rounded-2xl p-5" key={title}>
                  <View className="h-10 w-10 items-center justify-center rounded-xl bg-violet-400/10">
                    <CardIcon color="#C4B5FD" size={18} />
                  </View>
                  <View className="flex-1">
                    <Text className="text-base font-extrabold text-white">{title}</Text>
                    <Text className="mt-1 text-xs leading-5 text-slate-400">{detail}</Text>
                  </View>
                </GlassCard>
              );
            })}
          </View>
        </View>
        <View className="mt-9">
          <SiteButton href="/signup">Join the community</SiteButton>
        </View>
      </Container>
    </>
  );
}

function CommunityLearner({
  person,
  place,
}: {
  person: { name: string; focus: string; seed: string };
  place: number;
}) {
  const [avatarFailed, setAvatarFailed] = useState(false);
  return (
    <View className="flex-row items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.025] p-3">
      <Text className="w-6 text-xs font-bold text-slate-500">0{place}</Text>
      {avatarFailed ? (
        <View className="h-9 w-9 items-center justify-center rounded-full bg-indigo-400/15">
          <Text className="text-xs font-extrabold text-indigo-200">{person.name.slice(0, 1)}</Text>
        </View>
      ) : (
        <Image
          accessibilityLabel={`${person.name} avatar`}
          className="h-9 w-9 rounded-full border border-white/10 bg-slate-800"
          onError={() => setAvatarFailed(true)}
          source={{
            uri: `https://api.dicebear.com/9.x/avataaars/png?seed=${encodeURIComponent(person.seed)}&size=96`,
          }}
        />
      )}
      <View className="flex-1">
        <Text className="text-sm font-bold text-white">{person.name}</Text>
        <Text className="text-[10px] text-slate-500">{person.focus}</Text>
      </View>
      <Text className="text-xs font-bold text-emerald-300">{840 - (place - 1) * 75} XP</Text>
    </View>
  );
}

const faqs = [
  { category: "Getting started", q: "What is Fanavera?", a: "Fanavera is a learning and career platform for building skills, preparing for exams and interviews, and supporting organization learning." },
  { category: "Getting started", q: "Can I start learning for free?", a: "Yes. The Free Learner plan is designed to help you explore core courses, practice, progress tracking, and the community." },
  { category: "Learning", q: "How does adaptive learning work?", a: "Fanavera uses learning activity and practice results to help surface useful review and next steps. Standard learning flows do not need an AI call for every question." },
  { category: "Learning", q: "Can I use Fanavera on mobile and desktop?", a: "Fanavera supports mobile and web experiences so you can continue learning on the device that suits you." },
  { category: "Organizations", q: "Can an organization have its own branded portal?", a: "Organization plans are designed to support branded workspaces, cohorts, role-based access, and organization-level analytics." },
  { category: "Organizations", q: "Can I manage multiple cohorts?", a: "Yes. Organization workspaces are designed to organize learners into cohorts and align content with each group." },
  { category: "Billing", q: "Can I change my plan later?", a: "Plan changes and billing details will be available from your account. Organization requirements can be discussed with the Fanavera team." },
  { category: "Billing", q: "Is there an annual billing option?", a: "The pricing page includes an annual billing preview for learner plans. Final billing terms are confirmed during checkout." },
];

export function FAQPage() {
  const categories = ["All", ...new Set(faqs.map((faq) => faq.category))];
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState<string | null>(faqs[0].q);
  const results = useMemo(
    () =>
      faqs.filter(
        (faq) =>
          (category === "All" || faq.category === category) &&
          `${faq.q} ${faq.a}`.toLowerCase().includes(query.trim().toLowerCase())
      ),
    [category, query]
  );
  return (
    <Container className="py-16 md:py-24">
      <SectionHeading
        centered
        detail="Search answers about learning, plans, and organization workspaces."
        eyebrow="Frequently asked questions"
        title="Good questions deserve clear answers."
      />
      <View className="mx-auto mt-8 w-full max-w-3xl">
        <View className="flex-row items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-4">
          <Search color="#64748B" size={17} />
          <TextInput
            accessibilityLabel="Search frequently asked questions"
            className="h-12 flex-1 text-sm text-white outline-none"
            onChangeText={setQuery}
            placeholder="Search questions"
            placeholderTextColor="#64748B"
            value={query}
          />
        </View>
        <View className="my-5 flex-row flex-wrap gap-2">
          {categories.map((item) => (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: category === item }}
              className={`rounded-full border px-3.5 py-2 ${category === item ? "border-indigo-300/30 bg-indigo-400/10" : "border-white/10 bg-white/[0.025]"}`}
              key={item}
              onPress={() => setCategory(item)}
            >
              <Text className={`text-xs font-bold ${category === item ? "text-indigo-200" : "text-slate-400"}`}>{item}</Text>
            </Pressable>
          ))}
        </View>
        <View className="gap-3">
          {results.map((faq) => {
            const isOpen = expanded === faq.q;
            return (
              <GlassCard className="overflow-hidden rounded-2xl" key={faq.q}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ expanded: isOpen }}
                  className="flex-row items-center justify-between gap-4 p-5"
                  onPress={() => setExpanded(isOpen ? null : faq.q)}
                >
                  <View className="flex-1">
                    <Text className="mb-1 text-[10px] font-bold uppercase tracking-wide text-cyan-300">{faq.category}</Text>
                    <Text className="text-sm font-bold text-white">{faq.q}</Text>
                  </View>
                  <ChevronDown color="#94A3B8" size={17} style={{ transform: [{ rotate: isOpen ? "180deg" : "0deg" }] }} />
                </Pressable>
                {isOpen ? (
                  <View className="border-t border-white/[0.08] px-5 pb-5 pt-4">
                    <Text className="text-sm leading-6 text-slate-400">{faq.a}</Text>
                  </View>
                ) : null}
              </GlassCard>
            );
          })}
        </View>
        {results.length === 0 ? (
          <View className="items-center py-12">
            <Text className="text-sm font-bold text-white">No answers found</Text>
            <Text className="mt-2 text-xs text-slate-500">Try a shorter search or another category.</Text>
          </View>
        ) : null}
        <View className="mt-8 flex-row flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5">
          <View>
            <Text className="text-sm font-bold text-white">Still have questions?</Text>
            <Text className="mt-1 text-xs text-slate-400">Explore the platform or review plans and pricing.</Text>
          </View>
          <View className="flex-row gap-2">
            <SiteButton href="/pricing" variant="secondary">Pricing</SiteButton>
            <SiteButton href="/community">Community</SiteButton>
          </View>
        </View>
      </View>
    </Container>
  );
}
