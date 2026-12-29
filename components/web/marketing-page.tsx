import { Nunito_400Regular, Nunito_600SemiBold, Nunito_700Bold } from "@expo-google-fonts/nunito";
import { Raleway_700Bold, Raleway_800ExtraBold } from "@expo-google-fonts/raleway";
import { useFonts } from "expo-font";
import { router } from "expo-router";
import * as Linking from "expo-linking";
import { useEffect, useRef, useState } from "react";
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  useColorScheme,
  useWindowDimensions,
  View,
  type StyleProp,
  type TouchableOpacityProps,
  type ViewStyle,
} from "react-native";
import HoverLift from "@/components/web/hover-lift";
import type { ComponentRef } from "react";
import { apiRequest } from "@/utils/api";

export type MarketingPageKind =
  | "learning"
  | "careers"
  | "services"
  | "community"
  | "pricing"
  | "about"
  | "faq";

type CareerListing = {
  id: string;
  title: string;
  companyName: string;
  location: string;
  jobType: string;
  salaryRange: string | null;
  applicationUrl: string | null;
};

const lightColors = {
  ink: "#171717",
  purple: "#5B43CF",
  purpleDark: "#211A35",
  brandAccent: "#B58A1D",
  lilac: "#F3F1FC",
  cream: "#FAFAFB",
  coral: "#735BE0",
  coralPale: "#F5F3FC",
  blue: "#684FDB",
  bluePale: "#F7F6FA",
  green: "#684FDB",
  greenPale: "#F4F3F9",
  gold: "#684FDB",
  goldPale: "#F2EFFF",
  pink: "#F7F5FB",
  muted: "#667085",
  line: "#E7E7EC",
  white: "#FFFFFF",
  buttonText: "#FFFFFF",
};

const darkColors: typeof lightColors = {
  ink: "#F5F5F7",
  purple: "#8069E8",
  purpleDark: "#17151D",
  brandAccent: "#E3BD59",
  lilac: "#1C1925",
  cream: "#0A0A0B",
  coral: "#C4B6FF",
  coralPale: "#211D2B",
  blue: "#B7A7FF",
  bluePale: "#151419",
  green: "#B7A7FF",
  greenPale: "#17161D",
  gold: "#A18DF7",
  goldPale: "#211D2C",
  pink: "#19171F",
  muted: "#A1A1AA",
  line: "#2A2A30",
  white: "#141417",
  buttonText: "#FFFFFF",
};

type ThemePalette = typeof lightColors;
const colors = lightColors;
const brandImages = {
  logo: require("../../assets/brand/fanavera-logo.png"),
  logoWhite: require("../../assets/brand/fanavera-logo-white.png"),
};
const pageCopy: Record<
  MarketingPageKind,
  {
    eyebrow: string;
    title: string;
    accent: string;
    description: string;
    cta: string;
    image: number;
    cards: { title: string; detail: string; label: string; color: string }[];
  }
> = {
  learning: {
    eyebrow: "LEARN AT YOUR OWN PACE",
    title: "Make the next big goal feel doable.",
    accent: "doable.",
    description:
      "Build a steady study rhythm with focused lessons and practice for the exams and skills you care about.",
    cta: "Find your learning path",
    image: require("../../assets/homepage/classroom.jpg"),
    cards: [
      { title: "School & entrance exams", detail: "JAMB, WAEC, and after-school study paths.", label: "EXAM PREP", color: colors.lilac },
      { title: "Professional qualifications", detail: "Structured support for your next credential.", label: "PROFESSIONAL", color: colors.goldPale },
      { title: "English proficiency", detail: "Build confidence in language, one practice at a time.", label: "LANGUAGE", color: colors.bluePale },
      { title: "Technology skills", detail: "Explore practical digital and certification tracks.", label: "TECH", color: colors.greenPale },
    ],
  },
  careers: {
    eyebrow: "CAREER CORNER",
    title: "Your next opportunity starts with a plan.",
    accent: "a plan.",
    description:
      "Find a role, tell your story with confidence, and prepare for the conversations that move you forward.",
    cta: "Explore career support",
    image: require("../../assets/homepage/career-team.jpg"),
    cards: [
      { title: "Make your experience clear", detail: "Shape your strengths into a focused, easy-to-read resume.", label: "RESUME", color: colors.coralPale },
      { title: "Practice the conversation", detail: "Get comfortable answering questions before interview day.", label: "INTERVIEWS", color: colors.lilac },
      { title: "Keep an eye on what’s next", detail: "Browse current opportunities from the Fanavera career feed.", label: "OPPORTUNITIES", color: colors.bluePale },
    ],
  },
  services: {
    eyebrow: "PRACTICAL SUPPORT",
    title: "The right tools for your next move.",
    accent: "next move.",
    description:
      "Learning and career tools are easier to use when they work together. Start with the one that helps most today.",
    cta: "Create your free account",
    image: require("../../assets/homepage/digital-learning.jpg"),
    cards: [
      { title: "Resume builder", detail: "Organize your experience and make your strengths easy to see.", label: "CAREER TOOL", color: colors.coralPale },
      { title: "Mock interviews", detail: "Practice explaining your skills and prepare for common questions.", label: "PRACTICE", color: colors.lilac },
      { title: "Study plans & reminders", detail: "Build a manageable routine around your learning goals.", label: "LEARNING", color: colors.greenPale },
    ],
  },
  community: {
    eyebrow: "GROW BETTER TOGETHER",
    title: "A little encouragement can change your study day.",
    accent: "study day.",
    description:
      "Fanavera is shaping a calmer place to learn alongside people working toward their own next chapter.",
    cta: "Get updates from Fanavera",
    image: require("../../assets/homepage/study-group.jpg"),
    cards: [
      { title: "Learning circles", detail: "Small groups organized around shared goals and steady progress.", label: "COMING SOON", color: colors.lilac },
      { title: "Study sessions", detail: "Make room for focused practice, check-ins, and fresh motivation.", label: "COMING SOON", color: colors.bluePale },
      { title: "Celebrate progress", detail: "Notice the small wins that help big goals feel possible.", label: "COMING SOON", color: colors.goldPale },
    ],
  },
  pricing: {
    eyebrow: "SIMPLE, FLEXIBLE OPTIONS",
    title: "Choose the support that fits your season.",
    accent: "your season.",
    description:
      "Start with the basics, then add more structure when you’re ready. These draft prices are here for planning and can be customized.",
    cta: "Start learning for free",
    image: require("../../assets/homepage/blog-notes.jpg"),
    cards: [],
  },
  about: {
    eyebrow: "ABOUT FANAVERA",
    title: "Big goals. Little steps. Real progress.",
    accent: "Real progress.",
    description:
      "Fanavera Prep brings learning and career preparation into one thoughtful space, so your next chapter feels within reach.",
    cta: "Meet your study companion",
    image: require("../../assets/homepage/study-group.jpg"),
    cards: [
      { title: "Make learning practical", detail: "Focus on useful skills, meaningful practice, and clear next steps.", label: "OUR APPROACH", color: colors.bluePale },
      { title: "Keep progress human", detail: "Build momentum with a steady pace instead of all-or-nothing pressure.", label: "OUR BELIEF", color: colors.coralPale },
      { title: "Keep Vera in your corner", detail: "A friendly guide to help you stay focused and find your next move.", label: "MEET VERA", color: colors.lilac },
    ],
  },
  faq: {
    eyebrow: "A FEW HELPFUL ANSWERS",
    title: "Good questions deserve clear answers.",
    accent: "clear answers.",
    description:
      "A quick guide to learning with Fanavera, using the career tools, and choosing a starting point.",
    cta: "Get started",
    image: require("../../assets/homepage/classroom.jpg"),
    cards: [
      { title: "What can I study?", detail: "Explore exam prep, professional qualifications, English proficiency, and technology learning paths.", label: "LEARNING", color: colors.lilac },
      { title: "Can I study on my own schedule?", detail: "Yes. Build a routine around focused sessions and return to your progress when it suits you.", label: "YOUR PACE", color: colors.greenPale },
      { title: "What is Vera?", detail: "Vera is Fanavera’s friendly study companion, here to help you find a manageable next step.", label: "YOUR GUIDE", color: colors.goldPale },
      { title: "Are the prices final?", detail: "No. The pricing shown is a draft for planning and will be customized before it is offered.", label: "PRICING", color: colors.coralPale },
    ],
  },
};

const draftPlans = [
  {
    name: "Start",
    price: "₦0",
    period: "always free",
    description: "A friendly first step for exploring Fanavera.",
    features: ["Browse learning paths", "Build a basic study routine", "Access selected free lessons"],
    color: colors.greenPale,
    action: "Start free",
  },
  {
    name: "Prep Plus",
    price: "₦4,500",
    period: "per month · draft",
    description: "More structure for a focused exam or learning goal.",
    features: ["Full access to selected courses", "Practice and progress tools", "Study reminders"],
    color: colors.lilac,
    action: "Choose Prep Plus",
    featured: true,
  },
  {
    name: "All Access",
    price: "₦9,500",
    period: "per month · draft",
    description: "Learning and career support in one flexible plan.",
    features: ["Everything in Prep Plus", "Resume and interview tools", "Priority access to new programs"],
    color: colors.goldPale,
    action: "Choose All Access",
  },
];

const surfaceKeys = ["lilac", "coralPale", "bluePale", "greenPale", "goldPale", "pink"] as const;

function themedSurface(value: string, palette: ThemePalette) {
  const key = surfaceKeys.find((surface) => lightColors[surface] === value);
  return key ? palette[key] : palette.lilac;
}

function BrandWordmark({ inverse = false }: { inverse?: boolean }) {
  const styles = useThemeStyles();
  const dark = useColorScheme() === "dark";
  return (
    <Image
      accessibilityLabel="Fanavera"
      resizeMode="contain"
      source={inverse || dark ? brandImages.logoWhite : brandImages.logo}
      style={styles.brandImage}
    />
  );
}

function TouchableOpacity({
  accessibilityLabel,
  accessibilityRole,
  accessibilityState,
  children,
  disabled,
  onPress,
  onHoverIn,
  style,
}: Omit<Pick<
  TouchableOpacityProps,
  | "accessibilityLabel"
  | "accessibilityRole"
  | "accessibilityState"
  | "children"
  | "disabled"
  | "onPress"
  | "style"
>, "style"> & { onHoverIn?: () => void; style?: StyleProp<ViewStyle> }) {
  return (
    <HoverLift
      accessibilityLabel={accessibilityLabel}
      accessibilityRole={accessibilityRole ?? "button"}
      accessibilityState={accessibilityState}
      disabled={disabled}
      onHoverIn={onHoverIn}
      onPress={onPress}
      style={style}
    >
      {children}
    </HoverLift>
  );
}

function ActionButton({
  children,
  onPress,
  secondary = false,
}: {
  children: string;
  onPress: () => void;
  secondary?: boolean;
}) {
  const styles = useThemeStyles();
  return (
    <HoverLift
      accessibilityRole="button"
      hoverStyle={secondary ? styles.buttonSecondaryHover : styles.buttonHover}
      onPress={onPress}
      style={[styles.button, secondary && styles.buttonSecondary]}
    >
      <Text style={[styles.buttonText, secondary && styles.buttonTextSecondary]}>{children}</Text>
      <Text style={[styles.buttonArrow, secondary && styles.buttonTextSecondary]}>↗</Text>
    </HoverLift>
  );
}

export default function MarketingPage({ kind }: { kind: MarketingPageKind }) {
  const [fontsLoaded] = useFonts({
    Nunito_400Regular,
    Nunito_600SemiBold,
    Nunito_700Bold,
    Raleway_700Bold,
    Raleway_800ExtraBold,
  });
  const { width } = useWindowDimensions();
  const palette = useColorScheme() === "dark" ? darkColors : lightColors;
  const styles = useThemeStyles();
  const isMobile = width < 760;
  const [menuOpen, setMenuOpen] = useState(false);
  const page = pageCopy[kind];
  const scrollRef = useRef<ComponentRef<typeof ScrollView> | null>(null);
  const [jobs, setJobs] = useState<CareerListing[]>([]);
  const [jobsError, setJobsError] = useState("");

  useEffect(() => {
    if (kind !== "careers") return;
    void apiRequest<{ jobs: CareerListing[] }>("/api/homepage", {
      auth: false,
      cache: "no-store",
    }).then((response) => {
      if (!Array.isArray(response.jobs)) {
        throw new Error("The career feed returned an unexpected response.");
      }
      setJobs(response.jobs);
      setJobsError("");
    }).catch((error: unknown) => {
      console.error("Unable to load public career listings:", error);
      setJobsError(error instanceof Error ? error.message : "Career listings could not be loaded.");
    });
  }, [kind]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ x: 0, y: 0, animated: false });
  }, [kind]);

  const startSignup = () => router.push("/(routes)/sign-up");
  const openInternal = (path: "/resume" | "/interviews" | "/blog") => {
    void Linking.openURL(`https://www.fanavera.com${path}`).catch((error: unknown) => {
      console.error(`Unable to open Fanavera page ${path}:`, error);
    });
  };
  const openJob = (url: string | null) => {
    if (url) {
      void Linking.openURL(url).catch((error: unknown) => {
        console.error("Unable to open career listing:", error);
      });
    } else {
      startSignup();
    }
  };

  if (!fontsLoaded) return null;

  return (
    <View style={styles.page}>
      <View style={styles.header}>
        <View style={[styles.headerInner, isMobile && styles.headerInnerMobile]}>
          <TouchableOpacity accessibilityRole="link" onPress={() => router.push("/")}>
            <BrandWordmark />
          </TouchableOpacity>
          {!isMobile ? (
            <View style={styles.nav}>
              <HoverLift accessibilityRole="button" hoverStyle={styles.navLinkHover} onPress={() => router.push("/learning")} style={styles.navLink}><Text style={styles.navText}>Learning</Text></HoverLift>
              <HoverLift accessibilityRole="button" hoverStyle={styles.navLinkHover} onPress={() => router.push("/community")} style={styles.navLink}><Text style={styles.navText}>Community</Text></HoverLift>
              <HoverLift accessibilityRole="button" hoverStyle={styles.navLinkHover} onPress={() => router.push("/careers")} style={styles.navLink}><Text style={styles.navText}>Careers</Text></HoverLift>
              <HoverLift accessibilityRole="button" hoverStyle={styles.navLinkHover} onPress={() => router.push("/pricing")} style={styles.navLink}><Text style={styles.navText}>Pricing</Text></HoverLift>
              <HoverLift accessibilityRole="button" hoverStyle={styles.navLinkHover} onPress={() => router.push("/about")} style={styles.navLink}><Text style={styles.navText}>About</Text></HoverLift>
            </View>
          ) : (
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel={menuOpen ? "Close menu" : "Open menu"}
              onPress={() => setMenuOpen((open) => !open)}
              style={styles.mobileMenuButton}
            >
              <Text style={styles.mobileMenuText}>{menuOpen ? "×" : "☰"}</Text>
            </TouchableOpacity>
          )}
          {!isMobile ? <ActionButton onPress={startSignup}>Join Fanavera</ActionButton> : null}
        </View>
        {isMobile && menuOpen ? (
          <View style={styles.mobileMenu}>
            {([
              ["Learning", "/learning"],
              ["Community", "/community"],
              ["Careers", "/careers"],
              ["Services", "/services"],
              ["Pricing", "/pricing"],
              ["About Fanavera", "/about"],
              ["FAQs", "/faq"],
            ] as const).map(([label, path]) => (
              <TouchableOpacity key={path} onPress={() => router.push(path)} style={styles.mobileMenuLink}>
                <Text style={styles.navText}>{label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        ) : null}
      </View>

      <ScrollView ref={scrollRef} contentContainerStyle={styles.scroll}>
        <View style={[styles.hero, isMobile && styles.heroMobile]}>
          <View style={styles.heroCopy}>
            <Text style={styles.eyebrow}>{page.eyebrow}</Text>
            <Text style={[styles.title, isMobile && styles.titleMobile]}>
              {page.title.replace(page.accent, "")}
              <Text style={styles.titleAccent}>{page.accent}</Text>
            </Text>
            <Text style={styles.description}>{page.description}</Text>
            <View style={[styles.heroActions, isMobile && styles.heroActionsMobile]}>
              <ActionButton onPress={startSignup}>{page.cta}</ActionButton>
              {kind === "pricing" ? (
                <ActionButton secondary onPress={() => router.push("/learning")}>Explore learning</ActionButton>
              ) : null}
            </View>
            {kind === "pricing" ? (
              <View style={styles.draftNotice}>
                <Text style={styles.draftNoticeText}>DRAFT PRICING</Text>
                <Text style={styles.draftNoticeBody}>Sample NGN rates only. Customize plan names, pricing, and benefits before launch.</Text>
              </View>
            ) : null}
          </View>
          <View style={[styles.heroArt, isMobile && styles.heroArtMobile]}>
            <Image source={page.image} resizeMode="cover" style={styles.heroImage} accessibilityLabel="Fanavera learners and learning" />
            <View style={[styles.heroBadge, kind === "community" ? styles.heroBadgeGreen : null]}>
              <Text style={styles.heroBadgeTitle}>{kind === "pricing" ? "A plan for your pace" : "Your next step, made clearer"}</Text>
              <Text style={styles.heroBadgeDetail}>Little steps add up.</Text>
            </View>
            {kind === "about" || kind === "community" ? (
              <Image
                source={require("../../assets/homepage/vera-professional.png")}
                resizeMode="cover"
                style={styles.vera}
                accessibilityLabel="Vera, the Fanavera study companion"
              />
            ) : null}
          </View>
        </View>

        {kind === "pricing" ? (
          <View style={[styles.section, isMobile && styles.sectionMobile]}>
            <View style={styles.planGrid}>
              {draftPlans.map((plan) => (
                <HoverLift hoverStyle={styles.cardHover} key={plan.name} style={[styles.planCard, { backgroundColor: themedSurface(plan.color, palette) }, plan.featured && styles.planCardFeatured, isMobile && styles.planCardMobile]}>
                  {plan.featured ? <Text style={styles.popular}>MOST POPULAR · DRAFT</Text> : null}
                  <Text style={styles.planName}>{plan.name}</Text>
                  <Text style={styles.planDescription}>{plan.description}</Text>
                  <View style={styles.priceLine}>
                    <Text style={styles.planPrice}>{plan.price}</Text>
                    <Text style={styles.planPeriod}>{plan.period}</Text>
                  </View>
                  {plan.features.map((feature) => (
                    <View key={feature} style={styles.planFeature}>
                      <Text style={styles.check}>✓</Text>
                      <Text style={styles.planFeatureText}>{feature}</Text>
                    </View>
                  ))}
                  <ActionButton secondary={!plan.featured} onPress={startSignup}>{plan.action}</ActionButton>
                </HoverLift>
              ))}
            </View>
            <View style={styles.pricingNote}>
              <Text style={styles.pricingNoteTitle}>Need a different setup?</Text>
              <Text style={styles.pricingNoteBody}>These are editable starter tiers, not a live payment offer. Courses and services may also be available individually.</Text>
            </View>
          </View>
        ) : kind === "faq" ? (
          <View style={[styles.section, isMobile && styles.sectionMobile]}>
            {page.cards.map((card, index) => (
              <HoverLift hoverStyle={styles.cardHover} key={card.title} style={[styles.faqCard, { backgroundColor: themedSurface(card.color, palette) }, isMobile && styles.faqCardMobile]}>
                <Text style={styles.cardLabel}>{card.label} · 0{index + 1}</Text>
                <Text style={styles.cardTitle}>{card.title}</Text>
                <Text style={styles.cardDetail}>{card.detail}</Text>
              </HoverLift>
            ))}
          </View>
        ) : (
          <>
            <View style={[styles.section, isMobile && styles.sectionMobile]}>
              <View style={styles.sectionHeading}>
                <Text style={styles.eyebrow}>{kind === "community" ? "A MORE HUMAN WAY TO GROW" : "BUILT AROUND YOUR NEXT CHAPTER"}</Text>
                <Text style={styles.sectionTitle}>{kind === "careers" ? "Build confidence at every step." : kind === "community" ? "A good place to keep showing up." : kind === "services" ? "Small tools. Meaningful momentum." : kind === "about" ? "A platform with people at its heart." : "Find a path that feels like yours."}</Text>
              </View>
              <View style={[styles.cardGrid, isMobile && styles.cardGridMobile]}>
                {page.cards.map((card, index) => (
                  <HoverLift hoverStyle={styles.cardHover} key={card.title} style={[styles.infoCard, { backgroundColor: themedSurface(card.color, palette) }, isMobile && styles.infoCardMobile]}>
                    <Text style={styles.cardIndex}>0{index + 1}</Text>
                    <Text style={styles.cardLabel}>{card.label}</Text>
                    <Text style={styles.cardTitle}>{card.title}</Text>
                    <Text style={styles.cardDetail}>{card.detail}</Text>
                    {kind === "services" && index < 2 ? (
                      <TouchableOpacity onPress={() => openInternal(index === 0 ? "/resume" : "/interviews")} style={styles.textLink}>
                        <Text style={styles.textLinkText}>{index === 0 ? "Open resume builder" : "Explore mock interviews"} ↗</Text>
                      </TouchableOpacity>
                    ) : null}
                  </HoverLift>
                ))}
              </View>
            </View>
            {kind === "careers" ? (
              <View style={[styles.jobsSection, isMobile && styles.sectionMobile]}>
                <View style={styles.sectionHeading}>
                  <Text style={styles.eyebrow}>FRESH OPPORTUNITIES</Text>
                  <Text style={styles.sectionTitle}>Roles worth a closer look.</Text>
                </View>
                {jobsError ? <Text style={styles.listingMessage}>Career listings are unavailable right now. Please try again later.</Text> : null}
                {!jobsError && jobs.length === 0 ? <Text style={styles.listingMessage}>No active listings at the moment. Explore the career toolkit while you get ready for your next opportunity.</Text> : null}
                {jobs.slice(0, 5).map((job) => (
                  <View key={job.id} style={styles.jobCard}>
                    <View style={styles.jobCopy}>
                      <Text style={styles.jobTitle}>{job.title}</Text>
                      <Text style={styles.jobMeta}>{job.companyName} · {job.location} · {job.jobType}{job.salaryRange ? ` · ${job.salaryRange}` : ""}</Text>
                    </View>
                    <TouchableOpacity onPress={() => openJob(job.applicationUrl)} style={styles.jobButton}>
                      <Text style={styles.jobButtonText}>View role ↗</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            ) : null}
            {kind === "community" ? (
              <View style={styles.comingSoonBand}>
                <Text style={styles.comingSoonLabel}>COMMUNITY SPACES · COMING SOON</Text>
                <Text style={styles.comingSoonTitle}>Be among the first to hear when the doors open.</Text>
                <ActionButton onPress={startSignup}>Get updates</ActionButton>
              </View>
            ) : null}
          </>
        )}

        <View style={[styles.bottomCta, isMobile && styles.bottomCtaMobile]}>
          <View style={styles.bottomCtaCopy}>
            <Text style={styles.bottomCtaEyebrow}>BIG GOALS. LITTLE STEPS.</Text>
            <Text style={styles.bottomCtaTitle}>Your next chapter can start today.</Text>
            <Text style={styles.bottomCtaDetail}>Choose one small step, and let Fanavera help you keep moving.</Text>
          </View>
          <ActionButton onPress={startSignup}>Create your account</ActionButton>
        </View>
        <View style={styles.footer}>
          <View style={styles.footerTop}>
            <BrandWordmark inverse />
            <Text style={styles.footerCopy}>Learning and career support for wherever you’re headed next.</Text>
            <View style={styles.footerLinks}>
              <TouchableOpacity onPress={() => router.push("/learning")}><Text style={styles.footerLink}>Learning</Text></TouchableOpacity>
              <TouchableOpacity onPress={() => router.push("/services")}><Text style={styles.footerLink}>Services</Text></TouchableOpacity>
              <TouchableOpacity onPress={() => router.push("/pricing")}><Text style={styles.footerLink}>Pricing</Text></TouchableOpacity>
              <TouchableOpacity onPress={() => router.push("/about")}><Text style={styles.footerLink}>About</Text></TouchableOpacity>
              <TouchableOpacity onPress={() => router.push("/faq")}><Text style={styles.footerLink}>FAQs</Text></TouchableOpacity>
              <TouchableOpacity onPress={() => openInternal("/blog")}><Text style={styles.footerLink}>Blog</Text></TouchableOpacity>
            </View>
          </View>
          <Text style={styles.copyright}>© {new Date().getFullYear()} Fanavera Prep. All rights reserved.</Text>
        </View>
      </ScrollView>
    </View>
  );
}

function createStyles(colors: ThemePalette) {
  return StyleSheet.create({
  page: { backgroundColor: colors.cream, flex: 1 },
  header: { backgroundColor: colors.white, borderBottomColor: colors.line, borderBottomWidth: 1 },
  headerInner: { alignItems: "center", alignSelf: "center", flexDirection: "row", justifyContent: "space-between", maxWidth: 1280, minHeight: 82, paddingHorizontal: 28, width: "100%" },
  headerInnerMobile: { paddingHorizontal: 18 },
  brandImage: { height: 53, width: 176 },
  nav: { alignItems: "center", flexDirection: "row", gap: 8 },
  navLink: { borderRadius: 18, paddingHorizontal: 10, paddingVertical: 10 },
  navLinkHover: { backgroundColor: colors.lilac },
  navText: { color: colors.ink, fontFamily: "Nunito_700Bold", fontSize: 13 },
  mobileMenuButton: { alignItems: "center", borderColor: colors.line, borderRadius: 12, borderWidth: 1, height: 42, justifyContent: "center", width: 44 },
  mobileMenuText: { color: colors.purple, fontSize: 22 },
  mobileMenu: { backgroundColor: colors.white, borderTopColor: colors.line, borderTopWidth: 1, paddingHorizontal: 20, paddingVertical: 8 },
  mobileMenuLink: { borderBottomColor: colors.line, borderBottomWidth: 1, paddingVertical: 13 },
  scroll: { paddingBottom: 0 },
  hero: { alignItems: "center", alignSelf: "center", flexDirection: "row", gap: 64, justifyContent: "space-between", maxWidth: 1224, minHeight: 560, paddingHorizontal: 28, paddingVertical: 56, width: "100%" },
  heroMobile: { alignItems: "stretch", flexDirection: "column", gap: 32, paddingHorizontal: 20, paddingVertical: 42 },
  heroCopy: { flex: 1, maxWidth: 600 },
  eyebrow: { color: colors.purple, fontFamily: "Nunito_700Bold", fontSize: 11, letterSpacing: 1.6 },
  title: { color: colors.ink, fontFamily: "Raleway_800ExtraBold", fontSize: 57, lineHeight: 66, marginTop: 16 },
  titleMobile: { fontSize: 42, lineHeight: 49 },
  titleAccent: { color: colors.coral },
  description: { color: colors.muted, fontFamily: "Nunito_400Regular", fontSize: 16, lineHeight: 26, marginTop: 17, maxWidth: 520 },
  heroActions: { alignItems: "center", flexDirection: "row", flexWrap: "wrap", gap: 12, marginTop: 24 },
  heroActionsMobile: { alignItems: "stretch", flexDirection: "column" },
  button: { alignItems: "center", backgroundColor: colors.gold, borderRadius: 26, flexDirection: "row", gap: 10, justifyContent: "center", minHeight: 48, paddingHorizontal: 18 },
  buttonHover: { backgroundColor: colors.purple },
  buttonSecondary: { backgroundColor: colors.white, borderColor: colors.purple, borderWidth: 1 },
  buttonSecondaryHover: { backgroundColor: colors.lilac },
  buttonText: { color: colors.buttonText, fontFamily: "Nunito_700Bold", fontSize: 13 },
  buttonTextSecondary: { color: colors.purple },
  buttonArrow: { color: colors.buttonText, fontFamily: "Nunito_700Bold", fontSize: 17 },
  heroArt: { backgroundColor: colors.lilac, borderRadius: 36, height: 390, maxWidth: 510, overflow: "hidden", position: "relative", width: "46%" },
  heroArtMobile: { height: 300, maxWidth: undefined, width: "100%" },
  heroImage: { height: "100%", width: "100%" },
  heroBadge: { backgroundColor: colors.goldPale, borderRadius: 17, bottom: 22, left: 20, maxWidth: 215, paddingHorizontal: 16, paddingVertical: 13, position: "absolute" },
  heroBadgeGreen: { backgroundColor: colors.greenPale },
  heroBadgeTitle: { color: colors.ink, fontFamily: "Raleway_700Bold", fontSize: 14 },
  heroBadgeDetail: { color: colors.muted, fontFamily: "Nunito_600SemiBold", fontSize: 11, marginTop: 4 },
  vera: { borderColor: colors.white, borderRadius: 42, borderWidth: 4, height: 84, position: "absolute", right: 20, top: 20, width: 84 },
  draftNotice: { backgroundColor: colors.goldPale, borderRadius: 15, marginTop: 22, maxWidth: 445, padding: 14 },
  draftNoticeText: { color: colors.purple, fontFamily: "Nunito_700Bold", fontSize: 10, letterSpacing: 1.1 },
  draftNoticeBody: { color: colors.ink, fontFamily: "Nunito_400Regular", fontSize: 12, lineHeight: 18, marginTop: 4 },
  section: { alignSelf: "center", maxWidth: 1224, paddingHorizontal: 28, paddingVertical: 72, width: "100%" },
  sectionMobile: { paddingHorizontal: 20, paddingVertical: 50 },
  sectionHeading: { marginBottom: 26, maxWidth: 680 },
  sectionTitle: { color: colors.ink, fontFamily: "Raleway_800ExtraBold", fontSize: 34, lineHeight: 42, marginTop: 10 },
  cardGrid: { flexDirection: "row", flexWrap: "wrap", gap: 16 },
  cardGridMobile: { flexDirection: "column" },
  infoCard: { borderColor: colors.line, borderRadius: 20, borderWidth: 1, flex: 1, minHeight: 230, minWidth: 210, padding: 22 },
  infoCardMobile: { flex: 0, minWidth: 0 },
  cardIndex: { color: colors.purple, fontFamily: "Raleway_700Bold", fontSize: 13 },
  cardLabel: { color: colors.purple, fontFamily: "Nunito_700Bold", fontSize: 9, letterSpacing: 1.2, marginTop: 15 },
  cardTitle: { color: colors.ink, fontFamily: "Raleway_700Bold", fontSize: 20, lineHeight: 26, marginTop: 10 },
  cardDetail: { color: colors.muted, fontFamily: "Nunito_400Regular", fontSize: 13, lineHeight: 20, marginTop: 8 },
  textLink: { alignSelf: "flex-start", marginTop: 14 },
  textLinkText: { color: colors.purple, fontFamily: "Nunito_700Bold", fontSize: 11 },
  jobsSection: { backgroundColor: colors.bluePale, paddingHorizontal: 28, paddingVertical: 64 },
  listingMessage: { color: colors.muted, fontFamily: "Nunito_400Regular", fontSize: 13, lineHeight: 20, paddingVertical: 14 },
  jobCard: { alignItems: "center", alignSelf: "center", backgroundColor: colors.white, borderColor: colors.line, borderRadius: 16, borderWidth: 1, flexDirection: "row", justifyContent: "space-between", marginBottom: 10, maxWidth: 1168, padding: 18, width: "100%" },
  jobCopy: { flex: 1, paddingRight: 12 },
  jobTitle: { color: colors.ink, fontFamily: "Raleway_700Bold", fontSize: 16 },
  jobMeta: { color: colors.muted, fontFamily: "Nunito_400Regular", fontSize: 11, marginTop: 5 },
  jobButton: { backgroundColor: colors.lilac, borderRadius: 18, paddingHorizontal: 13, paddingVertical: 9 },
  jobButtonText: { color: colors.purple, fontFamily: "Nunito_700Bold", fontSize: 11 },
  comingSoonBand: { alignItems: "center", backgroundColor: colors.purpleDark, paddingHorizontal: 22, paddingVertical: 54 },
  comingSoonLabel: { color: colors.gold, fontFamily: "Nunito_700Bold", fontSize: 10, letterSpacing: 1.3, textAlign: "center" },
  comingSoonTitle: { color: colors.white, fontFamily: "Raleway_700Bold", fontSize: 28, lineHeight: 36, marginBottom: 18, marginTop: 10, maxWidth: 620, textAlign: "center" },
  planGrid: { alignItems: "stretch", flexDirection: "row", flexWrap: "wrap", gap: 16 },
  planCard: { borderColor: colors.line, borderRadius: 22, borderWidth: 1, flex: 1, minWidth: 245, padding: 23 },
  cardHover: { borderColor: colors.purple, shadowColor: colors.purple, shadowOpacity: 0.13, shadowRadius: 16 },
  planCardMobile: { flex: 0, minWidth: 0, width: "100%" },
  planCardFeatured: { borderColor: colors.purple, borderWidth: 2 },
  popular: { color: colors.purple, fontFamily: "Nunito_700Bold", fontSize: 9, letterSpacing: 1, marginBottom: 10 },
  planName: { color: colors.ink, fontFamily: "Raleway_800ExtraBold", fontSize: 25 },
  planDescription: { color: colors.muted, fontFamily: "Nunito_400Regular", fontSize: 12, lineHeight: 18, minHeight: 42, marginTop: 7 },
  priceLine: { alignItems: "baseline", flexDirection: "row", flexWrap: "wrap", gap: 8, marginVertical: 19 },
  planPrice: { color: colors.ink, fontFamily: "Raleway_800ExtraBold", fontSize: 32 },
  planPeriod: { color: colors.muted, fontFamily: "Nunito_600SemiBold", fontSize: 10 },
  planFeature: { alignItems: "flex-start", flexDirection: "row", gap: 8, marginBottom: 11 },
  check: { color: colors.green, fontFamily: "Nunito_700Bold", fontSize: 14 },
  planFeatureText: { color: colors.ink, flex: 1, fontFamily: "Nunito_400Regular", fontSize: 12, lineHeight: 18 },
  pricingNote: { backgroundColor: colors.white, borderColor: colors.line, borderRadius: 17, borderWidth: 1, marginTop: 22, padding: 19 },
  pricingNoteTitle: { color: colors.ink, fontFamily: "Raleway_700Bold", fontSize: 15 },
  pricingNoteBody: { color: colors.muted, fontFamily: "Nunito_400Regular", fontSize: 12, lineHeight: 19, marginTop: 6 },
  faqCard: { borderColor: colors.line, borderRadius: 18, borderWidth: 1, marginBottom: 13, padding: 20 },
  faqCardMobile: { marginBottom: 12 },
  bottomCta: { alignItems: "center", alignSelf: "center", backgroundColor: colors.lilac, borderRadius: 24, flexDirection: "row", gap: 24, justifyContent: "space-between", marginBottom: 50, maxWidth: 1168, paddingHorizontal: 32, paddingVertical: 29, width: "92%" },
  bottomCtaMobile: { alignItems: "flex-start", flexDirection: "column", paddingHorizontal: 22, width: "92%" },
  bottomCtaCopy: { flex: 1 },
  bottomCtaEyebrow: { color: colors.purple, fontFamily: "Nunito_700Bold", fontSize: 9, letterSpacing: 1.3 },
  bottomCtaTitle: { color: colors.ink, fontFamily: "Raleway_700Bold", fontSize: 25, marginTop: 8 },
  bottomCtaDetail: { color: colors.muted, fontFamily: "Nunito_400Regular", fontSize: 12, lineHeight: 19, marginTop: 6 },
  footer: { backgroundColor: colors.purpleDark, paddingHorizontal: 28, paddingTop: 30 },
  footerTop: { alignItems: "center", alignSelf: "center", flexDirection: "row", flexWrap: "wrap", gap: 20, justifyContent: "space-between", maxWidth: 1224, paddingBottom: 24, width: "100%" },
  footerCopy: { color: "#D6D0E0", flex: 1, fontFamily: "Nunito_400Regular", fontSize: 12, minWidth: 180 },
  footerLinks: { alignItems: "center", flexDirection: "row", flexWrap: "wrap", gap: 17 },
  footerLink: { color: "#F5F1FC", fontFamily: "Nunito_600SemiBold", fontSize: 11 },
  copyright: { alignSelf: "center", borderTopColor: "#FFFFFF25", borderTopWidth: 1, color: "#C9C1D7", fontFamily: "Nunito_400Regular", fontSize: 10, maxWidth: 1224, paddingBottom: 18, paddingTop: 15, width: "100%" },
  });
}

const lightStyles = createStyles(lightColors);
const darkStyles = createStyles(darkColors);

function useThemeStyles() {
  return useColorScheme() === "dark" ? darkStyles : lightStyles;
}
