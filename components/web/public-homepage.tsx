import { LinearGradient } from "expo-linear-gradient";
import { Nunito_400Regular, Nunito_600SemiBold, Nunito_700Bold } from "@expo-google-fonts/nunito";
import { Raleway_700Bold, Raleway_800ExtraBold } from "@expo-google-fonts/raleway";
import { useFonts } from "expo-font";
import { router } from "expo-router";
import * as Linking from "expo-linking";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import {
  Animated,
  Pressable,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  useColorScheme,
  useWindowDimensions,
  View,
  type ImageSourcePropType,
  type ImageStyle,
  type StyleProp,
  type TouchableOpacityProps,
  type ViewStyle,
} from "react-native";
import HoverLift from "@/components/web/hover-lift";
import { apiRequest } from "@/utils/api";

const lightColors = {
  ink: "#111111",
  purple: "#5B43CF",
  purpleDark: "#1C1730",
  purpleLight: "#725DD7",
  brandAccent: "#B58A1D",
  gold: "#684FDB",
  goldPale: "#F3EEDC",
  cream: "#F1EAD9",
  white: "#FBF8F1",
  muted: "#667085",
  line: "#111111",
  lavender: "#F3F1FC",
  coral: "#B58A1D",
  coralPale: "#F7F1E2",
  green: "#684FDB",
  blue: "#684FDB",
  bluePale: "#F3F1FC",
  mint: "#F7F1E2",
  pink: "#FBF8F1",
  buttonText: "#FFFFFF",
};

const darkColors: typeof lightColors = {
  ink: "#F5F5F7",
  purple: "#8069E8",
  purpleDark: "#17151D",
  purpleLight: "#C9BEFF",
  brandAccent: "#E3BD59",
  gold: "#A18DF7",
  goldPale: "#211D2C",
  cream: "#0A0A0B",
  white: "#141417",
  muted: "#A1A1AA",
  line: "#2A2A30",
  lavender: "#1C1925",
  coral: "#C4B6FF",
  coralPale: "#211D2B",
  green: "#B7A7FF",
  blue: "#B7A7FF",
  bluePale: "#151419",
  mint: "#17161D",
  pink: "#19171F",
  buttonText: "#FFFFFF",
};

type HomepagePalette = typeof lightColors;
const images = {
  hero: require("../../assets/homepage/study-group.jpg"),
  classroom: require("../../assets/homepage/classroom.jpg"),
  career: require("../../assets/homepage/career-team.jpg"),
  digital: require("../../assets/homepage/digital-learning.jpg"),
  blog: require("../../assets/homepage/blog-notes.jpg"),
  vera: require("../../assets/homepage/vera-professional.png"),
  logo: require("../../assets/brand/fanavera-logo.png"),
  logoWhite: require("../../assets/brand/fanavera-logo-white.png"),
  icon: require("../../assets/brand/fanavera-icon.png"),
  iconWhite: require("../../assets/brand/fanavera-icon-white.png"),
};

type HomepageCourse = {
  id: string;
  name: string;
  slug: string;
  description: string;
  level: string;
  thumbnail: unknown;
  price: number;
  estimatedPrice: number;
  currency: string;
  ratings: number;
  purchased: number;
  tags: string;
};

type HomepagePost = {
  slug: string;
  title: string;
  excerpt: string;
  coverUrl: string | null;
  category: string;
  publishedAt: string | null;
  authorName: string;
};

type HomepageJob = {
  id: string;
  title: string;
  companyName: string;
  location: string;
  jobType: string;
  salaryRange: string | null;
  applicationUrl: string | null;
  postedAt: string;
};

type HomepageOffer = {
  slug: string;
  title: string;
  description: string;
  discountTag: string | null;
  expiresAt: string | null;
};

type HomepageFeed = {
  courses: HomepageCourse[];
  posts: HomepagePost[];
  jobs: HomepageJob[];
  offers: HomepageOffer[];
};

const emptyFeed: HomepageFeed = {
  courses: [],
  posts: [],
  jobs: [],
  offers: [],
};

const serviceCards = [
  {
    eyebrow: "EXAM PREP",
    title: "Courses built around your next exam",
    detail: "Practice and lessons for JAMB, WAEC, professional exams, English, and tech.",
    image: images.classroom,
    action: "Browse courses",
    route: "/learning",
  },
  {
    eyebrow: "CAREER TOOLKIT",
    title: "Show up ready for your next role",
    detail: "Put your experience into a clear resume and keep your next move in view.",
    image: images.digital,
    action: "Build a resume",
    route: "/services",
  },
  {
    eyebrow: "PRACTICE ROOM",
    title: "Walk into interviews with confidence",
    detail: "Try a mock interview and get comfortable talking about what you can do.",
    image: images.career,
    action: "Try an interview",
    route: "/services",
  },
] as const;

const productHighlights = [
  {
    number: "01",
    title: "Choose your learning path",
    detail: "Browse focused courses for exams, careers, and professional goals.",
  },
  {
    number: "02",
    title: "Learn in one connected space",
    detail: "Keep lessons, practice, and your next steps together.",
  },
  {
    number: "03",
    title: "See the progress you are making",
    detail: "Stay on track with a clear view of your learning journey.",
  },
];

const faqs = [
  {
    question: "What can I learn with Fanavera Prep?",
    answer:
      "Fanavera brings together exam preparation, professional qualifications, English proficiency, and technology learning paths. Browse the current course shelf to see what is available.",
  },
  {
    question: "Can I study on my own schedule?",
    answer:
      "Yes. Your study plan, practice, and reminders are designed to fit around your day, so you can make progress in focused sessions.",
  },
  {
    question: "What is Vera?",
    answer:
      "Vera is Fanavera’s friendly study companion. She helps you find the next step, keep a steady rhythm, and celebrate progress along the way.",
  },
  {
    question: "Are career tools included?",
    answer:
      "The career toolkit includes a resume builder and mock interview practice. You can open either service from the Services section.",
  },
  {
    question: "How do I get started?",
    answer:
      "Create an account, choose the goal you are working toward, and start with one small step. Your progress will be ready when you return.",
  },
];

function VeraAvatar({
  size = 54,
  style,
  accessibilityLabel = "Vera, the Fanavera study companion",
}: {
  size?: number;
  style?: StyleProp<ImageStyle>;
  accessibilityLabel?: string;
}) {
  const styles = useThemeStyles();
  return (
    <Image
      accessible
      accessibilityLabel={accessibilityLabel}
      resizeMode="cover"
      source={images.vera}
      style={[
        styles.veraAvatar,
        { width: size, height: size, borderRadius: size / 2 },
        style,
      ]}
    />
  );
}

function BrandMark({ inverse = false }: { inverse?: boolean }) {
  const styles = useThemeStyles();
  const dark = useColorScheme() === "dark";
  return (
    <Image
      accessibilityLabel="Fanavera"
      resizeMode="contain"
      source={inverse || dark ? images.logoWhite : images.logo}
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

function SectionHeading({
  eyebrow,
  title,
  detail,
  centered = false,
}: {
  eyebrow: string;
  title: string;
  detail: string;
  centered?: boolean;
}) {
  const styles = useThemeStyles();
  return (
    <View style={[styles.sectionHeading, centered && styles.sectionHeadingCentered]}>
      <Text style={styles.sectionEyebrow}>{eyebrow}</Text>
      <Text style={[styles.sectionTitle, centered && styles.sectionTitleCentered]}>
        {title}
      </Text>
      <Text style={[styles.sectionDetail, centered && styles.sectionDetailCentered]}>
        {detail}
      </Text>
    </View>
  );
}

function MenuLink({
  title,
  detail,
  onPress,
  onHoverIn,
}: {
  title: string;
  detail: string;
  onPress: () => void;
  onHoverIn: () => void;
}) {
  const styles = useThemeStyles();
  return (
    <HoverLift
      accessibilityRole="button"
      hoverStyle={styles.menuLinkHover}
      onHoverIn={onHoverIn}
      onPress={onPress}
      style={styles.menuLink}
    >
      <View style={styles.menuLinkCopy}>
        <Text style={styles.menuLinkTitle}>{title}</Text>
        <Text style={styles.menuLinkDetail}>{detail}</Text>
      </View>
      <Text style={styles.menuLinkArrow}>↗</Text>
    </HoverLift>
  );
}

function FeedEmpty({
  title,
  detail,
  action,
  onPress,
}: {
  title: string;
  detail: string;
  action: string;
  onPress: () => void;
}) {
  const styles = useThemeStyles();
  return (
    <View style={styles.feedEmpty}>
      <VeraAvatar size={50} />
      <View style={styles.feedEmptyCopy}>
        <Text style={styles.feedEmptyTitle}>{title}</Text>
        <Text style={styles.feedEmptyDetail}>{detail}</Text>
      </View>
      <TouchableOpacity accessibilityRole="button" onPress={onPress} style={styles.feedEmptyAction}>
        <Text style={styles.feedEmptyActionText}>{action}</Text>
      </TouchableOpacity>
    </View>
  );
}

function getImageSource(value: unknown, fallback: ImageSourcePropType) {
  const uri =
    typeof value === "string"
      ? value
      : value && typeof value === "object" && "url" in value
        ? value.url
        : undefined;
  return typeof uri === "string" && /^https?:\/\//i.test(uri)
    ? { uri }
    : fallback;
}

function formatPrice(price: number, currency: string) {
  if (!Number.isFinite(price) || price <= 0) return "See course details";
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(price);
}

function PrimaryButton({
  children,
  onPress,
  dark = false,
}: {
  children: ReactNode;
  onPress: () => void;
  dark?: boolean;
}) {
  const styles = useThemeStyles();
  return (
    <HoverLift
      accessibilityRole="button"
      hoverStyle={styles.primaryButtonHover}
      onPress={onPress}
      style={[styles.primaryButton, dark && styles.primaryButtonDark]}
    >
      {children}
    </HoverLift>
  );
}

export default function PublicHomepage() {
  const [fontsLoaded] = useFonts({
    Nunito_400Regular,
    Nunito_600SemiBold,
    Nunito_700Bold,
    Raleway_700Bold,
    Raleway_800ExtraBold,
  });
  const { width } = useWindowDimensions();
  const colorScheme = useColorScheme();
  const colors = colorScheme === "dark" ? darkColors : lightColors;
  const styles = useThemeStyles();
  const isMobile = width < 760;
  const isCompact = width < 1080;
  const [menuOpen, setMenuOpen] = useState(false);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const hoverCloseRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const megaMenuEntrance = useRef(new Animated.Value(0)).current;
  const [faqOpen, setFaqOpen] = useState<number | null>(0);
  const [feed, setFeed] = useState<HomepageFeed>(emptyFeed);
  const [feedLoading, setFeedLoading] = useState(true);
  const [feedError, setFeedError] = useState("");
  const [actionError, setActionError] = useState("");

  const loadHomepage = useCallback(async () => {
    setFeedLoading(true);
    setFeedError("");
    try {
      const response = await apiRequest<HomepageFeed>("/api/homepage", {
        auth: false,
        cache: "no-store",
      });
      if (
        !Array.isArray(response.courses) ||
        !Array.isArray(response.posts) ||
        !Array.isArray(response.jobs) ||
        !Array.isArray(response.offers)
      ) {
        throw new Error("The homepage feed returned an unexpected response.");
      }
      setFeed(response);
    } catch (error) {
      console.error("Unable to load public homepage feeds:", error);
      setFeedError(
        error instanceof Error ? error.message : "Unable to load the latest updates."
      );
    } finally {
      setFeedLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadHomepage();
  }, [loadHomepage]);

  useEffect(() => {
    if (!megaMenuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMegaMenuOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [megaMenuOpen]);

  useEffect(
    () => () => {
      if (hoverCloseRef.current) clearTimeout(hoverCloseRef.current);
    },
    []
  );

  useEffect(() => {
    if (megaMenuOpen) {
      megaMenuEntrance.setValue(0);
      Animated.timing(megaMenuEntrance, {
        toValue: 1,
        duration: 160,
        useNativeDriver: true,
      }).start();
    }
  }, [megaMenuEntrance, megaMenuOpen]);

  const closeMenus = () => {
    if (hoverCloseRef.current) clearTimeout(hoverCloseRef.current);
    setMenuOpen(false);
    setMegaMenuOpen(false);
  };
  const openMegaMenu = () => {
    if (hoverCloseRef.current) clearTimeout(hoverCloseRef.current);
    setMegaMenuOpen(true);
  };
  const closeMegaMenuSoon = () => {
    if (hoverCloseRef.current) clearTimeout(hoverCloseRef.current);
    hoverCloseRef.current = setTimeout(() => setMegaMenuOpen(false), 450);
  };
  const openSignup = () => {
    closeMenus();
    router.push("/(routes)/sign-up");
  };
  const openLogin = () => {
    closeMenus();
    router.push("/(routes)/login");
  };
  const openInternal = (path: string) => {
    closeMenus();
    setActionError("");
    void Linking.openURL(`https://www.fanavera.com${path}`).catch((error: unknown) => {
      console.error(`Unable to open Fanavera page ${path}:`, error);
      setActionError("That page could not be opened. Please try again.");
    });
  };
  const openExternal = (url: string) => {
    setActionError("");
    void Linking.openURL(url).catch((error: unknown) => {
      console.error("Unable to open external career link:", error);
      setActionError("That application link could not be opened. Please try again.");
    });
  };
  const goToPage = (
    path: "/learning" | "/careers" | "/services" | "/pricing" | "/community" | "/about" | "/faq"
  ) => {
    closeMenus();
    router.push(path);
  };

  if (!fontsLoaded) return null;

  return (
    <View style={styles.page}>
      <View style={styles.announcement}>
        <View style={styles.announcementInner}>
          <Text style={styles.announcementText}>
            Big plans for your next chapter? Start with one small win.
          </Text>
          <TouchableOpacity
            accessibilityRole="button"
            onPress={openSignup}
            style={styles.announcementLink}
          >
            <Text style={styles.announcementLinkText}>Get started ↗</Text>
          </TouchableOpacity>
        </View>
      </View>

      <Pressable
        accessible={false}
        onHoverOut={!isCompact ? closeMegaMenuSoon : undefined}
        style={styles.header}
      >
        <View style={[styles.headerInner, isCompact && styles.headerInnerCompact]}>
          <BrandMark />
          {!isCompact ? (
            <View style={styles.desktopNav}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ expanded: megaMenuOpen }}
                onHoverIn={openMegaMenu}
                onPress={() => setMegaMenuOpen((open) => !open)}
                style={[
                  styles.navTrigger,
                  megaMenuOpen && styles.navTriggerActive,
                ]}
              >
                <Text style={styles.navText}>Explore</Text>
                <Text style={styles.navChevron}>{megaMenuOpen ? "⌃" : "⌄"}</Text>
              </Pressable>
              <HoverLift
                accessibilityRole="button"
                hoverStyle={styles.navLinkHover}
                onPress={() => goToPage("/learning")}
                style={styles.navLink}
              >
                <Text style={styles.navText}>Learning</Text>
              </HoverLift>
              <HoverLift
                accessibilityRole="button"
                hoverStyle={styles.navLinkHover}
                onPress={openLogin}
                style={styles.navLink}
              >
                <Text style={styles.navText}>LMS</Text>
              </HoverLift>
              <HoverLift
                accessibilityRole="button"
                hoverStyle={styles.navLinkHover}
                onPress={() => goToPage("/careers")}
                style={styles.navLink}
              >
                <Text style={styles.navText}>Careers</Text>
              </HoverLift>
              <HoverLift
                accessibilityRole="button"
                hoverStyle={styles.navLinkHover}
                onPress={() => goToPage("/community")}
                style={styles.navLink}
              >
                <Text style={styles.navText}>Community</Text>
              </HoverLift>
              <HoverLift
                accessibilityRole="button"
                hoverStyle={styles.navLinkHover}
                onPress={() => goToPage("/pricing")}
                style={styles.navLink}
              >
                <Text style={styles.navText}>Pricing</Text>
              </HoverLift>
              <HoverLift
                accessibilityRole="button"
                hoverStyle={styles.navLinkHover}
                onPress={() => openInternal("/blog")}
                style={styles.navLink}
              >
                <Text style={styles.navText}>Blog</Text>
              </HoverLift>
            </View>
          ) : (
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel={menuOpen ? "Close menu" : "Open menu"}
              accessibilityState={{ expanded: menuOpen }}
              onPress={() => setMenuOpen((open) => !open)}
              style={styles.mobileMenuButton}
            >
              <Text style={styles.mobileMenuButtonText}>{menuOpen ? "×" : "☰"}</Text>
            </TouchableOpacity>
          )}
          {!isCompact ? (
            <View style={styles.headerActions}>
              <HoverLift
                accessibilityRole="button"
                hoverStyle={styles.navLinkHover}
                onPress={openLogin}
                style={styles.navLink}
              >
                <Text style={styles.navText}>Log in</Text>
              </HoverLift>
              <PrimaryButton onPress={openSignup}>
                <Text style={styles.primaryButtonText}>Create account</Text>
              </PrimaryButton>
            </View>
          ) : null}
        </View>
        {megaMenuOpen && !isCompact ? (
          <Pressable
            accessible={false}
            onHoverIn={openMegaMenu}
            onHoverOut={closeMegaMenuSoon}
            style={styles.megaMenu}
          >
            <Animated.View
              style={[
                styles.megaMenuInner,
                {
                  opacity: megaMenuEntrance,
                  transform: [
                    {
                      translateY: megaMenuEntrance.interpolate({
                        inputRange: [0, 1],
                        outputRange: [-8, 0],
                      }),
                    },
                  ],
                },
              ]}
            >
              <View style={styles.megaMenuColumn}>
                <Text style={styles.megaMenuHeading}>LEARN</Text>
                <MenuLink
                  title="Course catalogue"
                  detail="Exam, English, professional, and tech prep."
                  onPress={() => goToPage("/learning")}
                  onHoverIn={openMegaMenu}
                />
                <MenuLink
                  title="Current offers"
                  detail="See active course and product offers."
                  onPress={() => goToPage("/pricing")}
                  onHoverIn={openMegaMenu}
                />
              </View>
              <View style={styles.megaMenuColumn}>
                <Text style={styles.megaMenuHeading}>CAREER</Text>
                <MenuLink
                  title="Open opportunities"
                  detail="Browse the latest career listings."
                  onPress={() => goToPage("/careers")}
                  onHoverIn={openMegaMenu}
                />
                <MenuLink
                  title="Resume & interview tools"
                  detail="Get ready to take your next step."
                  onPress={() => goToPage("/services")}
                  onHoverIn={openMegaMenu}
                />
              </View>
              <View style={styles.megaMenuColumn}>
                <Text style={styles.megaMenuHeading}>RESOURCES</Text>
                <MenuLink
                  title="Learning insights"
                  detail="Ideas and advice from the Fanavera blog."
                  onPress={() => openInternal("/blog")}
                  onHoverIn={openMegaMenu}
                />
                <MenuLink
                  title="Frequently asked questions"
                  detail="Answers about learning with Fanavera."
                  onPress={() => goToPage("/faq")}
                  onHoverIn={openMegaMenu}
                />
                <MenuLink
                  title="About Fanavera"
                  detail="Our approach to learning and progress."
                  onPress={() => goToPage("/about")}
                  onHoverIn={openMegaMenu}
                />
              </View>
              <View style={styles.megaMenuFeature}>
                <VeraAvatar size={60} />
                <Text style={styles.megaMenuFeatureTitle}>Vera says: you’ve got this.</Text>
                <Text style={styles.megaMenuFeatureDetail}>
                  Find a course and make your next move feel doable.
                </Text>
                <TouchableOpacity
                  accessibilityRole="button"
                  onHoverIn={openMegaMenu}
                  onPress={openSignup}
                  style={styles.megaMenuFeatureButton}
                >
                  <Text style={styles.megaMenuFeatureButtonText}>Start with Vera ↗</Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          </Pressable>
        ) : null}
        {isCompact && menuOpen ? (
          <View style={styles.mobileMenu}>
            <TouchableOpacity onPress={openLogin} style={styles.mobileMenuLink}>
              <Text style={styles.mobileMenuLinkText}>Open the LMS</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => goToPage("/learning")} style={styles.mobileMenuLink}>
              <Text style={styles.mobileMenuLinkText}>Learning</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => goToPage("/careers")} style={styles.mobileMenuLink}>
              <Text style={styles.mobileMenuLinkText}>Careers</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => goToPage("/community")} style={styles.mobileMenuLink}>
              <Text style={styles.mobileMenuLinkText}>Community</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => goToPage("/services")} style={styles.mobileMenuLink}>
              <Text style={styles.mobileMenuLinkText}>Services</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => goToPage("/pricing")} style={styles.mobileMenuLink}>
              <Text style={styles.mobileMenuLinkText}>Pricing</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => openInternal("/blog")} style={styles.mobileMenuLink}>
              <Text style={styles.mobileMenuLinkText}>Blog</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => goToPage("/faq")} style={styles.mobileMenuLink}>
              <Text style={styles.mobileMenuLinkText}>FAQs</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => goToPage("/about")} style={styles.mobileMenuLink}>
              <Text style={styles.mobileMenuLinkText}>About Fanavera</Text>
            </TouchableOpacity>
            <View style={styles.mobileMenuActions}>
              <TouchableOpacity onPress={openLogin} style={styles.navLink}>
                <Text style={styles.navText}>Log in</Text>
              </TouchableOpacity>
              <PrimaryButton onPress={openSignup}>
                <Text style={styles.primaryButtonText}>Create account</Text>
              </PrimaryButton>
            </View>
          </View>
        ) : null}
      </Pressable>

      <ScrollView contentContainerStyle={styles.scrollContent} onScroll={megaMenuOpen ? closeMegaMenuSoon : undefined}>
        <View style={styles.hero}>
          <View style={[styles.heroInner, isMobile && styles.heroInnerMobile]}>
            <View style={[styles.heroCopy, isMobile && styles.heroCopyMobile]}>
              <View style={styles.heroEyebrow}>
                <Text style={styles.heroEyebrowText}>FANAVERA PREP · YOUR NEXT CHAPTER</Text>
              </View>
              <Text style={[styles.heroTitle, isMobile && styles.heroTitleMobile]}>
                Learn for{"\n"}what’s <Text style={styles.heroTitleAccent}>next.</Text>
              </Text>
              <Text style={styles.heroDetail}>
                Exam prep, career tools, and practical learning paths, together in
                one place, with Vera helping you take the next step.
              </Text>
              <View style={[styles.heroActions, isMobile && styles.heroActionsMobile]}>
                <PrimaryButton onPress={() => goToPage("/learning")}>
                  <Text style={styles.primaryButtonText}>Explore courses</Text>
                  <Text style={styles.primaryButtonArrow}>↗</Text>
                </PrimaryButton>
                <TouchableOpacity
                  accessibilityRole="button"
                  onPress={() => goToPage("/services")}
                  style={styles.secondaryButton}
                >
                  <Text style={styles.secondaryButtonText}>See our services</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.heroProof}>
                <VeraAvatar size={42} />
                <View style={styles.heroProofCopy}>
                  <Text style={styles.heroProofTitle}>Small steps count.</Text>
                  <Text style={styles.heroProofDetail}>Vera’s here for every one.</Text>
                </View>
                <Text style={styles.heroProofNote}>STEADY PROGRESS</Text>
              </View>
            </View>

            <View style={[styles.heroVisual, isMobile && styles.heroVisualMobile]}>
              <Image
                accessibilityLabel="Learners working together around a table"
                resizeMode="cover"
                source={images.hero}
                style={styles.heroImage}
              />
              <LinearGradient
                colors={["rgba(36,26,58,0.02)", "rgba(36,26,58,0.82)"]}
                style={styles.heroImageShade}
              />
              <View style={styles.heroImageLabel}>
                <Text style={styles.heroImageLabelText}>THE FUTURE LOOKS LIKE YOU</Text>
              </View>
              <View style={styles.heroVeraCard}>
                <VeraAvatar size={68} />
                <View style={styles.heroVeraCopy}>
                  <Text style={styles.heroVeraEyebrow}>MEET YOUR STUDY BUDDY</Text>
                  <Text style={styles.heroVeraTitle}>Hi, I’m Vera.</Text>
                  <Text style={styles.heroVeraDetail}>Let’s get you ready.</Text>
                </View>
              </View>
            </View>
          </View>
          <View style={[styles.heroStats, isMobile && styles.heroStatsMobile]}>
            <View style={styles.heroStat}>
              <Text style={styles.heroStatNumber}>01</Text>
              <Text style={styles.heroStatText}>Find your path</Text>
            </View>
            <View style={styles.heroStatDivider} />
            <View style={styles.heroStat}>
              <Text style={styles.heroStatNumber}>02</Text>
              <Text style={styles.heroStatText}>Build your skills</Text>
            </View>
            <View style={styles.heroStatDivider} />
            <View style={styles.heroStat}>
              <Text style={styles.heroStatNumber}>03</Text>
              <Text style={styles.heroStatText}>Make your next move</Text>
            </View>
          </View>
        </View>

        <View
          style={[styles.howSection, isMobile && styles.howSectionMobile]}
          nativeID="how-it-works"
        >
          <View style={styles.howInner}>
            <SectionHeading
              eyebrow="A SIMPLE WAY FORWARD"
              title="Turn a big goal into your next small win."
              detail="A clear path from choosing what matters to building steady progress, one focused session at a time."
            />
            <View style={[styles.howGrid, isMobile && styles.howGridMobile]}>
              {productHighlights.map((item, index) => (
                <View
                  key={item.number}
                  style={[styles.howCard, index === 1 && styles.howCardAccent]}
                >
                  <Text style={styles.howNumber}>{item.number}</Text>
                  <Text style={styles.howTitle}>{item.title}</Text>
                  <Text style={styles.howDetail}>{item.detail}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        <View style={styles.productSection}>
          <View style={[styles.productInner, isMobile && styles.productInnerMobile]}>
            <View style={styles.productCopy}>
              <Text style={styles.productEyebrow}>THE FANAVERA LMS</Text>
              <Text style={[styles.productTitle, isMobile && styles.productTitleMobile]}>
                Your learning, all in one place.
              </Text>
              <Text style={styles.productDetail}>
                Discover a course, build a steady study rhythm, and keep your progress
                moving in a learning space made for your goals.
              </Text>
              <View style={[styles.productActions, isMobile && styles.productActionsMobile]}>
                <PrimaryButton onPress={openLogin}>
                  <Text style={styles.primaryButtonText}>Open the LMS</Text>
                  <Text style={styles.primaryButtonArrow}>↗</Text>
                </PrimaryButton>
                <TouchableOpacity
                  accessibilityRole="button"
                  onPress={() => goToPage("/learning")}
                  style={styles.productSecondaryButton}
                >
                  <Text style={styles.productSecondaryButtonText}>Browse courses</Text>
                  <Text style={styles.productSecondaryButtonArrow}>↗</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View
              style={[
                styles.productPreviewFrame,
                isMobile && styles.productPreviewFrameMobile,
              ]}
            >
              <View style={styles.productPreviewTop}>
                <View style={styles.productPreviewBrand}>
                  <View style={styles.productPreviewIcon}>
                    <Image source={images.iconWhite} style={styles.productPreviewIconImage} />
                  </View>
                  <Text style={styles.productPreviewBrandText}>Fanavera LMS</Text>
                </View>
                <Text style={styles.productPreviewBadge}>SAMPLE WORKSPACE</Text>
              </View>
              <View style={styles.productDashboard}>
                <View style={styles.productSidebar}>
                  <Text style={styles.productSidebarLabel}>YOUR SPACE</Text>
                  <View style={styles.productSidebarActive}>
                    <View style={styles.productSidebarActiveDot} />
                    <Text style={styles.productSidebarActiveText}>Overview</Text>
                  </View>
                  <Text style={styles.productSidebarItem}>My courses</Text>
                  <Text style={styles.productSidebarItem}>Practice</Text>
                  <Text style={styles.productSidebarItem}>Study plan</Text>
                </View>
                <View style={styles.productDashboardMain}>
                  <Text style={styles.productDashboardEyebrow}>YOUR LEARNING</Text>
                  <Text style={styles.productDashboardTitle}>A workspace made for progress.</Text>
                  <View style={styles.productDashboardStats}>
                    <View style={styles.productDashboardStat}>
                      <Text style={styles.productDashboardStatLabel}>Courses</Text>
                    </View>
                    <View style={styles.productDashboardStat}>
                      <Text style={styles.productDashboardStatLabel}>Practice</Text>
                    </View>
                    <View style={styles.productDashboardStat}>
                      <Text style={styles.productDashboardStatLabel}>Study plan</Text>
                    </View>
                  </View>
                  <View style={styles.productCourseCard}>
                    <Image
                      accessibilityLabel="Learning materials"
                      source={images.digital}
                      resizeMode="cover"
                      style={styles.productCourseImage}
                    />
                    <View style={styles.productCourseCopy}>
                      <Text style={styles.productCourseEyebrow}>EXPLORE THE CATALOGUE</Text>
                      <Text style={styles.productCourseTitle}>Find a path for your goal</Text>
                      <Text style={styles.productCourseMeta}>
                        Lessons, practice, and progress in one place
                      </Text>
                    </View>
                  </View>
                  <View style={styles.productReminder}>
                    <VeraAvatar size={34} />
                    <View style={styles.productReminderCopy}>
                      <Text style={styles.productReminderTitle}>A gentle nudge from Vera</Text>
                      <Text style={styles.productReminderDetail}>
                        Your next study session is ready when you are.
                      </Text>
                    </View>
                  </View>
                </View>
              </View>
            </View>
          </View>
        </View>

        {feedError ? (
          <View style={styles.feedError} accessibilityRole="alert">
            <Text style={styles.feedErrorText}>
              Live homepage updates are unavailable: {feedError}
            </Text>
            <TouchableOpacity
              accessibilityRole="button"
              disabled={feedLoading}
              onPress={() => void loadHomepage()}
              style={styles.feedErrorButton}
            >
              <Text style={styles.feedErrorButtonText}>
                {feedLoading ? "Refreshing…" : "Try again"}
              </Text>
            </TouchableOpacity>
          </View>
        ) : null}
        {actionError ? (
          <View style={styles.actionError} accessibilityRole="alert">
            <Text style={styles.actionErrorText}>{actionError}</Text>
          </View>
        ) : null}

        <View style={[styles.section, styles.courseSection]} nativeID="courses">
          <SectionHeading
            eyebrow="YOUR LEARNING, YOUR WAY"
            title="Find a course that moves you forward."
            detail="Explore the latest programs from the Fanavera course catalogue."
          />
          {feedLoading ? (
            <View style={styles.loadingCard}>
              <Text style={styles.loadingText}>Loading the course shelf…</Text>
            </View>
          ) : feed.courses.length ? (
            <View style={[styles.courseGrid, isMobile && styles.courseGridMobile]}>
              {feed.courses.slice(0, 4).map((course, index) => {
                const fallbackImages = [
                  images.classroom,
                  images.digital,
                  images.career,
                  images.hero,
                ];
                const category = course.tags.split(",")[0]?.trim() || course.level;
                return (
                  <HoverLift
                    key={course.id}
                    hoverStyle={styles.cardHover}
                    style={[styles.courseCard, isMobile && styles.courseCardMobile]}
                  >
                    <View style={styles.courseImageWrap}>
                      <Image
                        accessibilityLabel={`${course.name} course`}
                        resizeMode="cover"
                        source={getImageSource(course.thumbnail, fallbackImages[index])}
                        style={styles.courseImage}
                      />
                      <Text style={styles.courseCategory}>{category}</Text>
                    </View>
                    <View style={styles.courseCardBody}>
                      <View style={styles.courseMeta}>
                        <Text style={styles.courseLevel}>{course.level}</Text>
                        <Text style={styles.courseRating}>
                          {course.ratings > 0 ? `${course.ratings.toFixed(1)} rating` : "FANAVERA PREP"}
                        </Text>
                      </View>
                      <Text numberOfLines={2} style={styles.courseTitle}>{course.name}</Text>
                      <Text numberOfLines={3} style={styles.courseDescription}>
                        {course.description || "A focused learning path for your next goal."}
                      </Text>
                      <View style={styles.courseCardFooter}>
                        <Text style={styles.coursePrice}>
                          {formatPrice(course.price, course.currency)}
                        </Text>
                        <TouchableOpacity
                          accessibilityRole="button"
                          onPress={() => goToPage("/learning")}
                          style={styles.courseLink}
                        >
                          <Text style={styles.courseLinkText}>View course ↗</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </HoverLift>
                );
              })}
            </View>
          ) : (
            <FeedEmpty
              title="The course shelf is getting ready."
              detail="Browse learning paths or create an account to see what’s available next."
              action="Get started"
              onPress={openSignup}
            />
          )}
          <TouchableOpacity
            accessibilityRole="button"
            onPress={openSignup}
            style={styles.sectionTextLink}
          >
            <Text style={styles.sectionTextLinkText}>Explore all learning paths</Text>
            <Text style={styles.sectionTextLinkArrow}>↗</Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.promoSection, isMobile && styles.promoSectionMobile]}>
          <View style={[styles.promoBanner, isMobile && styles.promoBannerMobile]}>
            <View style={[styles.promoImageWrap, isMobile && styles.promoImageWrapMobile]}>
              <Image
                accessibilityLabel="Student studying with books and notes"
                resizeMode="cover"
                source={images.classroom}
                style={styles.promoImage}
              />
              <View style={styles.promoImageBadge}>
                <Text style={styles.promoImageBadgeText}>A FRESH START</Text>
              </View>
            </View>
            <View style={styles.promoCopy}>
              <Text style={styles.promoEyebrow}>YOUR NEXT BIG MOVE</Text>
              <Text style={styles.promoTitle}>A little prep goes a long way.</Text>
              <Text style={styles.promoDetail}>
                Make room for exam goals, career goals, and the skills you want
                to build next. We’ll help you turn the plan into practice.
              </Text>
              <TouchableOpacity
                accessibilityRole="button"
                onPress={() => goToPage("/services")}
                style={styles.promoLink}
              >
                <Text style={styles.promoLinkText}>See what you can do with Fanavera</Text>
                <Text style={styles.promoLinkArrow}>→</Text>
              </TouchableOpacity>
              <View style={styles.promoVeraNote}>
                <VeraAvatar size={46} />
                <Text style={styles.promoVeraQuote}>
                  “You don’t need it all figured out. Just the next step.”
                </Text>
              </View>
            </View>
          </View>
        </View>

        <View style={[styles.section, styles.servicesSection]} nativeID="services">
          <View style={[styles.servicesHeading, isMobile && styles.servicesHeadingMobile]}>
            <SectionHeading
              eyebrow="MORE THAN A COURSE"
              title="Useful tools for the real world."
              detail="From the exam room to your next interview, find practical support for what’s ahead."
            />
            <TouchableOpacity
              accessibilityRole="button"
              onPress={() => goToPage("/careers")}
              style={styles.servicesHeadingLink}
            >
              <Text style={styles.servicesHeadingLinkText}>Explore career support ↗</Text>
            </TouchableOpacity>
          </View>
          <View style={[styles.serviceGrid, isMobile && styles.serviceGridMobile]}>
            {serviceCards.map((service) => (
              <HoverLift
                hoverStyle={styles.cardHover}
                key={service.title}
                style={styles.serviceCard}
              >
                <Image
                  accessibilityLabel={service.title}
                  resizeMode="cover"
                  source={service.image}
                  style={styles.serviceImage}
                />
                <View style={styles.serviceBody}>
                  <Text style={styles.serviceEyebrow}>{service.eyebrow}</Text>
                  <Text style={styles.serviceTitle}>{service.title}</Text>
                  <Text style={styles.serviceDetail}>{service.detail}</Text>
                  <TouchableOpacity
                    accessibilityRole="button"
                    onPress={() => goToPage(service.route)}
                    style={styles.serviceLink}
                  >
                    <Text style={styles.serviceLinkText}>{service.action}</Text>
                    <Text style={styles.serviceLinkArrow}>↗</Text>
                  </TouchableOpacity>
                </View>
              </HoverLift>
            ))}
          </View>
        </View>

        <View style={styles.careerBand} nativeID="career">
          <View style={[styles.careerInner, isMobile && styles.careerInnerMobile]}>
            <View style={styles.careerIntro}>
              <Text style={styles.careerEyebrow}>CAREER CORNER</Text>
              <Text style={[styles.careerTitle, isMobile && styles.careerTitleMobile]}>
                Ready for what’s next at work?
              </Text>
              <Text style={styles.careerDetail}>
                Find new opportunities and build the skills to meet them with confidence.
              </Text>
              <View style={styles.careerVera}>
                <VeraAvatar size={48} />
                <Text style={styles.careerVeraText}>
                  Vera’s reminder: your next chapter can start today.
                </Text>
              </View>
            </View>
            <View style={styles.jobFeed}>
              <View style={styles.jobFeedHeading}>
                <Text style={styles.jobFeedTitle}>Fresh opportunities</Text>
                <Text style={styles.jobFeedCaption}>Updated from the Fanavera career feed</Text>
              </View>
              {feedLoading ? (
                <Text style={styles.jobFeedEmpty}>Loading current opportunities…</Text>
              ) : feed.jobs.length ? (
                feed.jobs.slice(0, 3).map((job) => (
                  <View key={job.id} style={styles.jobCard}>
                    <View style={styles.jobCardMain}>
                      <Text style={styles.jobTitle}>{job.title}</Text>
                      <Text style={styles.jobCompany}>{job.companyName}</Text>
                      <Text style={styles.jobMeta}>
                        {job.location} · {job.jobType}
                        {job.salaryRange ? ` · ${job.salaryRange}` : ""}
                      </Text>
                    </View>
                    <TouchableOpacity
                      accessibilityRole="button"
                      onPress={() =>
                        job.applicationUrl ? openExternal(job.applicationUrl) : openSignup()
                      }
                      style={styles.jobApplyButton}
                    >
                      <Text style={styles.jobApplyText}>View role</Text>
                      <Text style={styles.jobApplyArrow}>↗</Text>
                    </TouchableOpacity>
                  </View>
                ))
              ) : (
                <View style={styles.jobFeedEmptyWrap}>
                  <Text style={styles.jobFeedEmpty}>
                    No active job listings right now. Vera’s resume and interview tools can help
                    you get ready for the next one.
                  </Text>
                  <TouchableOpacity
                    accessibilityRole="button"
                    onPress={() => goToPage("/services")}
                    style={styles.jobFeedEmptyLink}
                  >
                    <Text style={styles.jobFeedEmptyLinkText}>Explore career tools ↗</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </View>
        </View>

        <View style={[styles.section, styles.offersSection]} nativeID="offers">
          <SectionHeading
            eyebrow="WAYS TO KEEP GROWING"
            title="Choose the support that fits your next step."
            detail="Explore learning and career plans, then find the level of support that works for you."
          />
          {feedLoading ? (
            <View style={styles.loadingCard}>
              <Text style={styles.loadingText}>Checking current offers…</Text>
            </View>
          ) : feed.offers.length ? (
            <View style={[styles.offerGrid, isMobile && styles.offerGridMobile]}>
              {feed.offers.slice(0, 3).map((offer, index) => (
                <HoverLift
                  key={offer.slug}
                  hoverStyle={styles.cardHover}
                  style={[
                    styles.offerCard,
                    index === 1 && styles.offerCardPurple,
                    isMobile && styles.offerCardMobile,
                  ]}
                >
                  <Text style={styles.offerMark}>0{index + 1}</Text>
                  {offer.discountTag ? (
                    <Text style={styles.offerTag}>{offer.discountTag}</Text>
                  ) : null}
                  <Text style={styles.offerTitle}>{offer.title}</Text>
                  <Text style={styles.offerDetail}>{offer.description}</Text>
                  <TouchableOpacity
                    accessibilityRole="button"
                    onPress={() => goToPage("/pricing")}
                    style={styles.offerLink}
                  >
                    <Text style={styles.offerLinkText}>See offer details</Text>
                    <Text style={styles.offerLinkArrow}>↗</Text>
                  </TouchableOpacity>
                </HoverLift>
              ))}
            </View>
          ) : (
            <FeedEmpty
              title="No active offers at the moment."
              detail="Check back soon for new programs and learning offers."
              action="Browse courses"
              onPress={() => goToPage("/learning")}
            />
          )}
        </View>

        <View style={[styles.blogSection, isMobile && styles.blogSectionMobile]} nativeID="blog">
          <View style={[styles.blogInner, isMobile && styles.blogInnerMobile]}>
            <View style={[styles.blogHeader, isMobile && styles.blogHeaderMobile]}>
              <SectionHeading
                eyebrow="FROM THE FANAVERA BLOG"
                title="A few good ideas for your next step."
                detail="Fresh perspectives on learning, careers, and showing up for your goals."
              />
              <TouchableOpacity
                accessibilityRole="button"
                onPress={() => openInternal("/blog")}
                style={styles.blogAllLink}
              >
                <Text style={styles.blogAllLinkText}>Visit the blog ↗</Text>
              </TouchableOpacity>
            </View>
            {feedLoading ? (
              <View style={styles.loadingCard}>
                <Text style={styles.loadingText}>Loading the latest stories…</Text>
              </View>
            ) : feed.posts.length ? (
              <View style={[styles.blogGrid, isMobile && styles.blogGridMobile]}>
                {feed.posts.slice(0, 3).map((post, index) => (
                  <HoverLift
                    accessibilityRole="button"
                    hoverStyle={styles.cardHover}
                    key={post.slug}
                    onPress={() => openInternal(`/blog/${encodeURIComponent(post.slug)}`)}
                    style={styles.blogCard}
                  >
                    <View style={styles.blogImageWrap}>
                      <Image
                        accessibilityLabel={post.title}
                        resizeMode="cover"
                        source={getImageSource(post.coverUrl, index % 2 ? images.blog : images.hero)}
                        style={styles.blogImage}
                      />
                      <Text style={styles.blogCategory}>{post.category}</Text>
                    </View>
                    <View style={styles.blogCardBody}>
                      <Text style={styles.blogTitle}>{post.title}</Text>
                      <Text numberOfLines={3} style={styles.blogExcerpt}>{post.excerpt}</Text>
                      <Text style={styles.blogAuthor}>
                        {post.authorName}
                        {post.publishedAt
                          ? ` · ${new Date(post.publishedAt).toLocaleDateString()}`
                          : ""}
                      </Text>
                    </View>
                  </HoverLift>
                ))}
              </View>
            ) : (
              <FeedEmpty
                title="The next story is on its way."
                detail="Visit the blog for learning insights and practical career advice."
                action="Open the blog"
                onPress={() => openInternal("/blog")}
              />
            )}
          </View>
        </View>

        <View style={[styles.section, styles.faqSection]} nativeID="faq">
          <View style={[styles.faqLayout, isMobile && styles.faqLayoutMobile]}>
            <View style={styles.faqIntro}>
              <SectionHeading
                eyebrow="GOOD TO KNOW"
                title="Questions? Vera’s got answers."
                detail="A few quick things people ask before they get started."
              />
              <View style={styles.faqVeraCard}>
                <VeraAvatar size={76} />
                <View style={styles.faqVeraCopy}>
                  <Text style={styles.faqVeraTitle}>Need a hand?</Text>
                  <Text style={styles.faqVeraDetail}>
                    Pick the question that’s on your mind. Vera will take it from here.
                  </Text>
                </View>
              </View>
            </View>
            <View style={styles.faqList}>
              {faqs.map((item, index) => {
                const isOpen = faqOpen === index;
                return (
                  <View key={item.question} style={styles.faqItem}>
                    <TouchableOpacity
                      accessibilityRole="button"
                      accessibilityState={{ expanded: isOpen }}
                      onPress={() => setFaqOpen(isOpen ? null : index)}
                      style={styles.faqQuestion}
                    >
                      <Text style={styles.faqQuestionText}>{item.question}</Text>
                      <Text style={styles.faqToggle}>{isOpen ? "−" : "+"}</Text>
                    </TouchableOpacity>
                    {isOpen ? <Text style={styles.faqAnswer}>{item.answer}</Text> : null}
                  </View>
                );
              })}
            </View>
          </View>
        </View>

        <View style={styles.bottomBanner}>
          <LinearGradient
            colors={[colors.purple, colors.purpleDark]}
            style={[styles.bottomBannerInner, isMobile && styles.bottomBannerInnerMobile]}
          >
            <View style={styles.bottomBannerCopy}>
              <Text style={styles.bottomBannerEyebrow}>YOUR NEXT CHAPTER STARTS HERE</Text>
              <Text style={styles.bottomBannerTitle}>Ready when you are.</Text>
              <Text style={styles.bottomBannerDetail}>
                Find your course, build your skills, and make your next move with Vera.
              </Text>
              <PrimaryButton onPress={openSignup}>
                <Text style={styles.primaryButtonText}>Create your free account</Text>
                <Text style={styles.primaryButtonArrow}>↗</Text>
              </PrimaryButton>
            </View>
            <VeraAvatar
              size={isMobile ? 126 : 174}
              style={styles.bottomBannerAvatar}
              accessibilityLabel="Vera is ready to help you get started"
            />
          </LinearGradient>
        </View>

        <View style={styles.footer}>
          <View style={[styles.footerMain, isMobile && styles.footerMainMobile]}>
            <View style={styles.footerBrandBlock}>
              <BrandMark inverse />
              <Text style={styles.footerDescription}>
                Learning, careers, and useful next steps, with Vera in your corner.
              </Text>
            </View>
            <View style={styles.footerColumn}>
              <Text style={styles.footerHeading}>Explore</Text>
              <TouchableOpacity onPress={() => goToPage("/learning")} style={styles.footerLinkButton}>
                <Text style={styles.footerLink}>Learning</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => goToPage("/careers")} style={styles.footerLinkButton}>
                <Text style={styles.footerLink}>Careers</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => goToPage("/community")} style={styles.footerLinkButton}>
                <Text style={styles.footerLink}>Community</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.footerColumn}>
              <Text style={styles.footerHeading}>Services</Text>
              <TouchableOpacity onPress={() => openInternal("/resume")} style={styles.footerLinkButton}>
                <Text style={styles.footerLink}>Resume builder</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => openInternal("/interviews")}
                style={styles.footerLinkButton}
              >
                <Text style={styles.footerLink}>Mock interviews</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => goToPage("/faq")} style={styles.footerLinkButton}>
                <Text style={styles.footerLink}>FAQs</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => goToPage("/pricing")} style={styles.footerLinkButton}>
                <Text style={styles.footerLink}>Pricing</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => goToPage("/about")} style={styles.footerLinkButton}>
                <Text style={styles.footerLink}>About Fanavera</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.footerColumn}>
              <Text style={styles.footerHeading}>Keep in touch</Text>
              <TouchableOpacity onPress={() => openInternal("/blog")} style={styles.footerLinkButton}>
                <Text style={styles.footerLink}>Learning insights</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={openLogin} style={styles.footerLinkButton}>
                <Text style={styles.footerLink}>Log in</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={openSignup} style={styles.footerLinkButton}>
                <Text style={styles.footerLink}>Create an account</Text>
              </TouchableOpacity>
            </View>
          </View>
          <View style={[styles.footerBottom, isMobile && styles.footerBottomMobile]}>
            <Text style={styles.copyright}>
              © {new Date().getFullYear()} Fanavera Prep. All rights reserved.
            </Text>
            <View style={styles.footerMottoWrap}>
              <VeraAvatar size={26} />
              <Text style={styles.footerMotto}>BIG GOALS. LITTLE STEPS.</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

function createStyles(colors: HomepagePalette) {
  const neoCard = {
    borderColor: colors.ink,
    borderRadius: 12,
    borderWidth: 2,
    elevation: 3,
    shadowColor: colors.ink,
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 0,
  };
  const neoButton = {
    borderColor: colors.ink,
    borderRadius: 8,
    borderWidth: 2,
    elevation: 2,
    shadowColor: colors.ink,
    shadowOffset: { width: 3, height: 3 },
    shadowOpacity: 0.18,
    shadowRadius: 0,
  };

  return StyleSheet.create({
  page: {
    backgroundColor: colors.cream,
    flex: 1,
  },
  announcement: {
    backgroundColor: colors.purpleDark,
    paddingHorizontal: 20,
  },
  announcementInner: {
    alignItems: "center",
    alignSelf: "center",
    flexDirection: "row",
    gap: 9,
    justifyContent: "center",
    maxWidth: 1220,
    minHeight: 38,
    width: "100%",
  },
  announcementText: {
    color: "#F6F1FC",
    fontSize: 12,
    fontWeight: "600",
  },
  announcementLink: {
    marginLeft: 8,
    paddingVertical: 6,
  },
  announcementLinkText: {
    color: colors.gold,
    fontSize: 12,
    fontWeight: "700",
  },
  header: {
    backgroundColor: colors.white,
    borderBottomColor: colors.ink,
    borderBottomWidth: 2,
    position: "relative",
    zIndex: 5,
  },
  headerInner: {
    alignItems: "center",
    alignSelf: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    maxWidth: 1280,
    minHeight: 82,
    paddingHorizontal: 28,
    width: "100%",
  },
  headerInnerCompact: {
    paddingHorizontal: 20,
  },
  brandImage: {
    height: 53,
    width: 176,
  },
  veraAvatar: {
    backgroundColor: colors.lavender,
    borderColor: colors.white,
    borderWidth: 2,
  },
  desktopNav: {
    alignItems: "center",
    flexDirection: "row",
    gap: 4,
  },
  navLink: {
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  navLinkHover: {
    backgroundColor: colors.lavender,
    borderColor: colors.ink,
    borderWidth: 1,
  },
  cardHover: {
    backgroundColor: colors.lavender,
    shadowColor: colors.ink,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 0.22,
    shadowRadius: 0,
  },
  navTrigger: {
    alignItems: "center",
    borderColor: colors.ink,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  navTriggerActive: {
    backgroundColor: colors.lavender,
  },
  navText: {
    color: colors.buttonText,
    fontFamily: "Nunito_700Bold",
    fontSize: 13,
    fontWeight: "700",
  },
  navChevron: {
    color: colors.purple,
    fontSize: 15,
    fontWeight: "800",
  },
  headerActions: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
  },
  primaryButton: {
    ...neoCard,
    alignItems: "center",
    backgroundColor: colors.gold,
    flexDirection: "row",
    gap: 10,
    justifyContent: "center",
    minHeight: 46,
    paddingHorizontal: 18,
  },
  primaryButtonHover: {
    backgroundColor: colors.purpleLight,
  },
  primaryButtonDark: {
    backgroundColor: colors.purpleDark,
  },
  primaryButtonText: {
    color: colors.buttonText,
    fontSize: 13,
    fontWeight: "800",
    textTransform: "uppercase",
  },
  primaryButtonArrow: {
    color: colors.buttonText,
    fontSize: 17,
    fontWeight: "800",
  },
  mobileMenuButton: {
    alignItems: "center",
    backgroundColor: colors.white,
    borderColor: colors.ink,
    borderRadius: 8,
    borderWidth: 2,
    height: 42,
    justifyContent: "center",
    width: 46,
  },
  mobileMenuButtonText: {
    color: colors.purple,
    fontSize: 22,
  },
  megaMenu: {
    left: 0,
    paddingHorizontal: 28,
    position: "absolute",
    right: 0,
    top: 80,
    zIndex: 6,
  },
  megaMenuInner: {
    ...neoCard,
    alignSelf: "center",
    backgroundColor: colors.white,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 20,
    maxWidth: 1224,
    padding: 22,
    width: "100%",
  },
  megaMenuColumn: {
    flex: 1,
    minWidth: 190,
  },
  megaMenuHeading: {
    color: colors.purpleLight,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.3,
    marginBottom: 8,
  },
  menuLink: {
    alignItems: "center",
    borderRadius: 12,
    flexDirection: "row",
    gap: 12,
    justifyContent: "space-between",
    minHeight: 62,
    paddingHorizontal: 9,
    paddingVertical: 8,
  },
  menuLinkHover: {
    backgroundColor: colors.lavender,
  },
  menuLinkCopy: {
    flex: 1,
  },
  menuLinkTitle: {
    color: colors.ink,
    fontSize: 13,
    fontWeight: "800",
  },
  menuLinkDetail: {
    color: colors.muted,
    fontSize: 11,
    lineHeight: 16,
    marginTop: 4,
  },
  menuLinkArrow: {
    color: colors.purple,
    fontSize: 16,
  },
  megaMenuFeature: {
    backgroundColor: colors.lavender,
    borderRadius: 16,
    flexBasis: 205,
    flexGrow: 0,
    padding: 16,
  },
  megaMenuFeatureTitle: {
    color: colors.ink,
    fontFamily: "Raleway_700Bold",
    fontSize: 16,
    lineHeight: 21,
    marginTop: 9,
  },
  megaMenuFeatureDetail: {
    color: colors.muted,
    fontSize: 11,
    lineHeight: 16,
    marginTop: 6,
  },
  megaMenuFeatureButton: {
    ...neoButton,
    alignSelf: "flex-start",
    backgroundColor: colors.gold,
    marginTop: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  megaMenuFeatureButtonText: {
    color: colors.ink,
    fontSize: 11,
    fontWeight: "800",
  },
  mobileMenu: {
    backgroundColor: colors.white,
    borderTopColor: colors.line,
    borderTopWidth: 1,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  mobileMenuLink: {
    borderBottomColor: colors.line,
    borderBottomWidth: 1,
    paddingVertical: 13,
  },
  mobileMenuLinkText: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: "700",
  },
  mobileMenuActions: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 12,
  },
  scrollContent: {
    paddingBottom: 0,
  },
  hero: {
    backgroundColor: colors.cream,
    paddingHorizontal: 28,
    paddingTop: 58,
  },
  heroInner: {
    alignItems: "center",
    alignSelf: "center",
    flexDirection: "row",
    gap: 42,
    justifyContent: "space-between",
    maxWidth: 1224,
    minHeight: 490,
    width: "100%",
  },
  heroInnerMobile: {
    alignItems: "stretch",
    flexDirection: "column",
    gap: 30,
  },
  heroCopy: {
    flex: 1,
    maxWidth: 550,
    paddingBottom: 20,
  },
  heroCopyMobile: {
    paddingBottom: 0,
  },
  heroEyebrow: {
    ...neoCard,
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: colors.white,
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  heroEyebrowText: {
    color: colors.purple,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.1,
  },
  heroTitle: {
    color: colors.ink,
    fontFamily: "Raleway_800ExtraBold",
    fontSize: 62,
    lineHeight: 70,
    marginTop: 24,
    textTransform: "uppercase",
  },
  heroTitleMobile: {
    fontSize: 45,
    lineHeight: 52,
    marginTop: 20,
  },
  heroTitleAccent: {
    color: colors.purple,
  },
  heroDetail: {
    color: colors.muted,
    fontSize: 16,
    lineHeight: 26,
    marginTop: 16,
    maxWidth: 490,
  },
  heroActions: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    marginTop: 24,
  },
  heroActionsMobile: {
    alignItems: "stretch",
    flexDirection: "column",
  },
  secondaryButton: {
    ...neoCard,
    alignItems: "center",
    backgroundColor: colors.white,
    borderColor: colors.purple,
    borderWidth: 2,
    justifyContent: "center",
    minHeight: 46,
    paddingHorizontal: 18,
  },
  secondaryButtonText: {
    color: colors.purple,
    fontSize: 13,
    fontWeight: "800",
    textTransform: "uppercase",
  },
  heroProof: {
    alignItems: "center",
    flexDirection: "row",
    gap: 11,
    marginTop: 30,
  },
  heroProofCopy: {
    flex: 1,
  },
  heroProofTitle: {
    color: colors.ink,
    fontSize: 12,
    fontWeight: "800",
  },
  heroProofDetail: {
    color: colors.muted,
    fontSize: 11,
    marginTop: 3,
  },
  heroProofNote: {
    color: colors.purpleLight,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.8,
  },
  heroVisual: {
    alignSelf: "stretch",
    borderColor: colors.ink,
    borderRadius: 14,
    borderWidth: 4,
    flex: 1,
    maxHeight: 450,
    maxWidth: 560,
    minHeight: 410,
    overflow: "hidden",
    position: "relative",
    shadowColor: colors.ink,
    shadowOffset: { width: 8, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 0,
  },
  heroVisualMobile: {
    alignSelf: "center",
    flex: 0,
    height: 340,
    maxHeight: 380,
    minHeight: 340,
    width: "100%",
  },
  heroImage: {
    height: "100%",
    width: "100%",
  },
  heroImageShade: {
    bottom: 0,
    left: 0,
    position: "absolute",
    right: 0,
    top: 0,
  },
  heroImageLabel: {
    ...neoCard,
    backgroundColor: colors.brandAccent,
    borderRadius: 8,
    left: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
    position: "absolute",
    top: 16,
  },
  heroImageLabelText: {
    color: colors.ink,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1,
  },
  heroVeraCard: {
    ...neoCard,
    alignItems: "center",
    backgroundColor: colors.white,
    bottom: 17,
    flexDirection: "row",
    gap: 12,
    left: 17,
    padding: 12,
    position: "absolute",
    right: 17,
  },
  heroVeraCopy: {
    flex: 1,
  },
  heroVeraEyebrow: {
    color: colors.purpleLight,
    fontSize: 8,
    fontWeight: "800",
    letterSpacing: 1,
  },
  heroVeraTitle: {
    color: colors.ink,
    fontFamily: "Raleway_700Bold",
    fontSize: 18,
    marginTop: 4,
  },
  heroVeraDetail: {
    color: colors.muted,
    fontSize: 11,
    marginTop: 2,
  },
  heroStats: {
    alignItems: "center",
    alignSelf: "center",
    borderTopColor: colors.ink,
    borderTopWidth: 2,
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 35,
    maxWidth: 1224,
    paddingVertical: 20,
    width: "100%",
  },
  heroStatsMobile: {
    alignItems: "flex-start",
    flexDirection: "column",
    gap: 12,
  },
  heroStat: {
    alignItems: "center",
    flexDirection: "row",
    gap: 9,
    paddingHorizontal: 24,
  },
  heroStatNumber: {
    color: colors.purple,
    fontSize: 10,
    fontWeight: "900",
  },
  heroStatText: {
    color: colors.ink,
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  heroStatDivider: {
    backgroundColor: colors.line,
    height: 22,
    width: 1,
  },
  productSection: {
    backgroundColor: colors.purpleDark,
    paddingHorizontal: 28,
    paddingVertical: 68,
  },
  productInner: {
    alignItems: "center",
    alignSelf: "center",
    flexDirection: "row",
    gap: 48,
    maxWidth: 1224,
    width: "100%",
  },
  productInnerMobile: {
    alignItems: "stretch",
    flexDirection: "column",
    gap: 34,
  },
  productCopy: {
    flex: 1,
    maxWidth: 480,
  },
  productEyebrow: {
    color: colors.brandAccent,
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1.5,
  },
  productTitle: {
    color: "#FFFFFF",
    fontFamily: "Raleway_800ExtraBold",
    fontSize: 38,
    lineHeight: 46,
    marginTop: 13,
    textTransform: "uppercase",
  },
  productTitleMobile: {
    fontSize: 31,
    lineHeight: 37,
  },
  productDetail: {
    color: "#D6D0E0",
    fontSize: 14,
    lineHeight: 23,
    marginTop: 13,
    maxWidth: 440,
  },
  productActions: {
    alignItems: "center",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 11,
    marginTop: 27,
  },
  productActionsMobile: {
    alignItems: "stretch",
    flexDirection: "column",
  },
  productSecondaryButton: {
    ...neoButton,
    alignItems: "center",
    backgroundColor: colors.purpleDark,
    flexDirection: "row",
    gap: 8,
    justifyContent: "center",
    minHeight: 46,
    paddingHorizontal: 16,
  },
  productSecondaryButtonText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "800",
    textTransform: "uppercase",
  },
  productSecondaryButtonArrow: {
    color: colors.brandAccent,
    fontSize: 15,
    fontWeight: "800",
  },
  productPreviewFrame: {
    ...neoCard,
    backgroundColor: "#FFFFFF",
    flex: 1.15,
    maxWidth: 620,
    minWidth: 0,
    padding: 18,
  },
  productPreviewFrameMobile: {
    flex: 0,
    maxWidth: undefined,
    width: "100%",
  },
  productPreviewTop: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 15,
  },
  productPreviewBrand: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
  },
  productPreviewIcon: {
    alignItems: "center",
    backgroundColor: colors.purple,
    borderRadius: 8,
    height: 27,
    justifyContent: "center",
    width: 27,
  },
  productPreviewIconImage: {
    height: 20,
    width: 20,
  },
  productPreviewBrandText: {
    color: "#171717",
    fontFamily: "Raleway_700Bold",
    fontSize: 13,
  },
  productPreviewBadge: {
    color: "#6E61A1",
    fontSize: 8,
    fontWeight: "900",
    letterSpacing: 0.7,
  },
  productDashboard: {
    backgroundColor: "#F7F6FA",
    borderColor: colors.ink,
    borderRadius: 8,
    borderWidth: 2,
    flexDirection: "row",
    gap: 13,
    padding: 12,
  },
  productSidebar: {
    backgroundColor: "#FFFFFF",
    borderColor: colors.ink,
    borderRadius: 6,
    borderWidth: 1,
    gap: 12,
    padding: 10,
    width: 104,
  },
  productSidebarLabel: {
    color: "#8C8998",
    fontSize: 7,
    fontWeight: "900",
    letterSpacing: 0.8,
    marginBottom: 3,
  },
  productSidebarActive: {
    alignItems: "center",
    backgroundColor: "#EEEAFE",
    borderRadius: 7,
    flexDirection: "row",
    gap: 6,
    paddingHorizontal: 7,
    paddingVertical: 7,
  },
  productSidebarActiveDot: {
    backgroundColor: colors.purple,
    borderRadius: 3,
    height: 5,
    width: 5,
  },
  productSidebarActiveText: {
    color: "#4F3BB6",
    fontSize: 8,
    fontWeight: "800",
  },
  productSidebarItem: {
    color: "#6F6C79",
    fontSize: 8,
    paddingHorizontal: 7,
  },
  productDashboardMain: {
    flex: 1,
    minWidth: 0,
    paddingVertical: 3,
  },
  productDashboardEyebrow: {
    color: "#7669A8",
    fontSize: 7,
    fontWeight: "900",
    letterSpacing: 0.8,
  },
  productDashboardTitle: {
    color: "#171717",
    fontFamily: "Raleway_700Bold",
    fontSize: 15,
    lineHeight: 19,
    marginTop: 5,
  },
  productDashboardStats: {
    flexDirection: "row",
    gap: 8,
    marginTop: 12,
  },
  productDashboardStat: {
    backgroundColor: "#FFFFFF",
    borderColor: colors.ink,
    borderRadius: 5,
    borderWidth: 1,
    flex: 1,
    paddingHorizontal: 9,
    paddingVertical: 7,
  },
  productDashboardStatLabel: {
    color: "#777482",
    fontSize: 7,
    fontWeight: "700",
  },
  productCourseCard: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderColor: colors.ink,
    borderRadius: 6,
    borderWidth: 1,
    flexDirection: "row",
    gap: 9,
    marginTop: 9,
    padding: 8,
  },
  productCourseImage: {
    borderRadius: 6,
    height: 54,
    width: 50,
  },
  productCourseCopy: {
    flex: 1,
    minWidth: 0,
  },
  productCourseEyebrow: {
    color: "#7669A8",
    fontSize: 6,
    fontWeight: "900",
    letterSpacing: 0.5,
  },
  productCourseTitle: {
    color: "#24222A",
    fontFamily: "Raleway_700Bold",
    fontSize: 9,
    marginTop: 3,
  },
  productCourseMeta: {
    color: "#777482",
    fontSize: 7,
    marginTop: 2,
  },
  productReminder: {
    alignItems: "center",
    backgroundColor: "#EEEAFE",
    borderColor: colors.ink,
    borderRadius: 6,
    borderWidth: 1,
    flexDirection: "row",
    gap: 8,
    marginTop: 9,
    padding: 8,
  },
  productReminderCopy: {
    flex: 1,
    minWidth: 0,
  },
  productReminderTitle: {
    color: "#3E337A",
    fontSize: 8,
    fontWeight: "800",
  },
  productReminderDetail: {
    color: "#625B7E",
    fontSize: 7,
    lineHeight: 11,
    marginTop: 2,
  },
  section: {
    alignSelf: "center",
    maxWidth: 1224,
    paddingHorizontal: 28,
    width: "100%",
  },
  howSection: {
    backgroundColor: colors.white,
    paddingHorizontal: 28,
    paddingVertical: 68,
  },
  howSectionMobile: {
    paddingHorizontal: 18,
    paddingVertical: 52,
  },
  howInner: {
    alignSelf: "center",
    maxWidth: 1224,
    width: "100%",
  },
  howGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
  },
  howGridMobile: {
    flexDirection: "column",
  },
  howCard: {
    ...neoCard,
    backgroundColor: colors.bluePale,
    flex: 1,
    minHeight: 190,
    minWidth: 220,
    padding: 21,
  },
  howCardAccent: {
    backgroundColor: colors.lavender,
  },
  howNumber: {
    color: colors.brandAccent,
    fontFamily: "Raleway_800ExtraBold",
    fontSize: 24,
  },
  howTitle: {
    color: colors.ink,
    fontFamily: "Raleway_700Bold",
    fontSize: 17,
    lineHeight: 23,
    marginTop: 22,
    textTransform: "uppercase",
  },
  howDetail: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 19,
    marginTop: 8,
  },
  courseSection: {
    backgroundColor: colors.cream,
    paddingBottom: 56,
    paddingTop: 78,
  },
  sectionHeading: {
    maxWidth: 650,
    marginBottom: 25,
  },
  sectionHeadingCentered: {
    alignSelf: "center",
    alignItems: "center",
    textAlign: "center",
  },
  sectionEyebrow: {
    color: colors.purpleLight,
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1.7,
  },
  sectionTitle: {
    color: colors.ink,
    fontFamily: "Raleway_800ExtraBold",
    fontSize: 34,
    lineHeight: 42,
    marginTop: 9,
    textTransform: "uppercase",
  },
  sectionTitleCentered: {
    textAlign: "center",
  },
  sectionDetail: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 22,
    marginTop: 8,
  },
  sectionDetailCentered: {
    maxWidth: 560,
    textAlign: "center",
  },
  courseGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 18,
  },
  courseGridMobile: {
    flexDirection: "column",
  },
  courseCard: {
    ...neoCard,
    backgroundColor: colors.white,
    flexBasis: "23%",
    flexGrow: 1,
    minWidth: 225,
    overflow: "hidden",
  },
  courseCardMobile: {
    flexBasis: "auto",
    minWidth: 0,
  },
  courseImageWrap: {
    height: 160,
    position: "relative",
  },
  courseImage: {
    height: "100%",
    width: "100%",
  },
  courseCategory: {
    backgroundColor: colors.purpleDark,
    borderColor: colors.ink,
    borderRadius: 8,
    borderWidth: 1,
    color: colors.buttonText,
    fontSize: 9,
    fontWeight: "900",
    left: 12,
    overflow: "hidden",
    paddingHorizontal: 9,
    paddingVertical: 6,
    position: "absolute",
    top: 12,
  },
  courseCardBody: {
    padding: 16,
  },
  courseMeta: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  courseLevel: {
    color: colors.purpleLight,
    fontSize: 10,
    fontWeight: "800",
  },
  courseRating: {
    color: colors.muted,
    fontSize: 8,
    fontWeight: "800",
  },
  courseTitle: {
    color: colors.ink,
    fontFamily: "Raleway_700Bold",
    fontSize: 17,
    lineHeight: 23,
    marginTop: 12,
    minHeight: 46,
    textTransform: "uppercase",
  },
  courseDescription: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 6,
    minHeight: 54,
  },
  courseCardFooter: {
    alignItems: "center",
    borderTopColor: colors.line,
    borderTopWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 15,
    paddingTop: 12,
  },
  coursePrice: {
    color: colors.ink,
    fontSize: 11,
    fontWeight: "800",
  },
  courseLink: {
    paddingVertical: 5,
  },
  courseLinkText: {
    color: colors.purple,
    fontSize: 10,
    fontWeight: "900",
  },
  sectionTextLink: {
    alignItems: "center",
    alignSelf: "flex-start",
    flexDirection: "row",
    gap: 7,
    marginTop: 22,
    paddingVertical: 8,
  },
  sectionTextLinkText: {
    color: colors.purple,
    fontSize: 12,
    fontWeight: "900",
  },
  sectionTextLinkArrow: {
    color: colors.purple,
    fontSize: 16,
  },
  loadingCard: {
    ...neoCard,
    backgroundColor: colors.lavender,
    padding: 22,
  },
  loadingText: {
    color: colors.purple,
    fontSize: 13,
    fontWeight: "700",
  },
  feedEmpty: {
    ...neoCard,
    alignItems: "center",
    backgroundColor: colors.lavender,
    flexDirection: "row",
    gap: 14,
    padding: 18,
  },
  feedEmptyCopy: {
    flex: 1,
  },
  feedEmptyTitle: {
    color: colors.ink,
    fontFamily: "Raleway_700Bold",
    fontSize: 15,
  },
  feedEmptyDetail: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 4,
  },
  feedEmptyAction: {
    ...neoButton,
    backgroundColor: colors.gold,
    paddingHorizontal: 13,
    paddingVertical: 9,
  },
  feedEmptyActionText: {
    color: colors.buttonText,
    fontSize: 10,
    fontWeight: "900",
    textTransform: "uppercase",
  },
  promoSection: {
    backgroundColor: colors.goldPale,
    paddingHorizontal: 28,
    paddingVertical: 42,
  },
  promoSectionMobile: {
    paddingHorizontal: 18,
    paddingVertical: 30,
  },
  promoBanner: {
    ...neoCard,
    alignItems: "center",
    alignSelf: "center",
    backgroundColor: colors.white,
    flexDirection: "row",
    gap: 30,
    maxWidth: 1168,
    overflow: "hidden",
    padding: 14,
    width: "100%",
  },
  promoBannerMobile: {
    alignItems: "stretch",
    flexDirection: "column",
    gap: 0,
    padding: 10,
  },
  promoImageWrap: {
    borderRadius: 8,
    height: 330,
    overflow: "hidden",
    position: "relative",
    width: "42%",
  },
  promoImageWrapMobile: {
    height: 210,
    width: "100%",
  },
  promoImage: {
    height: "100%",
    width: "100%",
  },
  promoImageBadge: {
    borderColor: colors.ink,
    borderRadius: 8,
    borderWidth: 1,
    backgroundColor: colors.gold,
    bottom: 12,
    left: 12,
    paddingHorizontal: 10,
    paddingVertical: 7,
    position: "absolute",
  },
  promoImageBadgeText: {
    color: colors.ink,
    fontSize: 9,
    fontWeight: "900",
  },
  promoCopy: {
    flex: 1,
    paddingHorizontal: 18,
    paddingVertical: 18,
  },
  promoEyebrow: {
    color: colors.coral,
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1.5,
  },
  promoTitle: {
    color: colors.ink,
    fontFamily: "Raleway_700Bold",
    fontSize: 29,
    lineHeight: 36,
    marginTop: 9,
    maxWidth: 410,
    textTransform: "uppercase",
  },
  promoDetail: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 21,
    marginTop: 10,
    maxWidth: 500,
  },
  promoLink: {
    alignItems: "center",
    alignSelf: "flex-start",
    flexDirection: "row",
    gap: 9,
    marginTop: 17,
    paddingVertical: 6,
  },
  promoLinkText: {
    color: colors.purple,
    fontSize: 12,
    fontWeight: "900",
  },
  promoLinkArrow: {
    color: colors.purple,
    fontSize: 17,
  },
  promoVeraNote: {
    alignItems: "center",
    borderTopColor: colors.line,
    borderTopWidth: 1,
    flexDirection: "row",
    gap: 10,
    marginTop: 18,
    paddingTop: 13,
  },
  promoVeraQuote: {
    color: colors.ink,
    flex: 1,
    fontSize: 11,
    fontStyle: "italic",
    lineHeight: 17,
  },
  servicesSection: {
    backgroundColor: colors.coralPale,
    paddingBottom: 82,
    paddingTop: 82,
  },
  servicesHeading: {
    alignItems: "flex-end",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  servicesHeadingMobile: {
    alignItems: "flex-start",
    flexDirection: "column",
  },
  servicesHeadingLink: {
    marginBottom: 25,
    paddingVertical: 7,
  },
  servicesHeadingLinkText: {
    color: colors.purple,
    fontSize: 12,
    fontWeight: "900",
  },
  serviceGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 18,
  },
  serviceGridMobile: {
    flexDirection: "column",
  },
  serviceCard: {
    ...neoCard,
    backgroundColor: colors.white,
    flex: 1,
    minWidth: 240,
    overflow: "hidden",
  },
  serviceImage: {
    height: 190,
    width: "100%",
  },
  serviceBody: {
    padding: 18,
  },
  serviceEyebrow: {
    color: colors.purpleLight,
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1.4,
  },
  serviceTitle: {
    color: colors.ink,
    fontFamily: "Raleway_700Bold",
    fontSize: 18,
    lineHeight: 25,
    marginTop: 9,
    textTransform: "uppercase",
  },
  serviceDetail: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 19,
    marginTop: 7,
    minHeight: 57,
  },
  serviceLink: {
    alignItems: "center",
    alignSelf: "flex-start",
    flexDirection: "row",
    gap: 7,
    marginTop: 9,
    paddingVertical: 6,
  },
  serviceLinkText: {
    color: colors.purple,
    fontSize: 11,
    fontWeight: "900",
  },
  serviceLinkArrow: {
    color: colors.purple,
    fontSize: 15,
  },
  careerBand: {
    backgroundColor: colors.purpleDark,
    paddingHorizontal: 28,
    paddingVertical: 76,
  },
  careerInner: {
    alignSelf: "center",
    flexDirection: "row",
    gap: 56,
    maxWidth: 1168,
    width: "100%",
  },
  careerInnerMobile: {
    flexDirection: "column",
    gap: 30,
  },
  careerIntro: {
    flex: 0.8,
    justifyContent: "center",
  },
  careerEyebrow: {
    color: colors.gold,
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1.5,
  },
  careerTitle: {
    color: colors.white,
    fontFamily: "Raleway_700Bold",
    fontSize: 35,
    lineHeight: 43,
    marginTop: 13,
  },
  careerTitleMobile: {
    fontSize: 29,
    lineHeight: 37,
  },
  careerDetail: {
    color: "#DCD3EE",
    fontSize: 14,
    lineHeight: 23,
    marginTop: 11,
    maxWidth: 420,
  },
  careerVera: {
    alignItems: "center",
    flexDirection: "row",
    gap: 11,
    marginTop: 25,
    maxWidth: 370,
  },
  careerVeraText: {
    color: colors.white,
    flex: 1,
    fontSize: 11,
    fontStyle: "italic",
    lineHeight: 18,
  },
  jobFeed: {
    ...neoCard,
    backgroundColor: colors.white,
    flex: 1.2,
    padding: 20,
  },
  jobFeedHeading: {
    marginBottom: 7,
  },
  jobFeedTitle: {
    color: colors.ink,
    fontFamily: "Raleway_700Bold",
    fontSize: 18,
  },
  jobFeedCaption: {
    color: colors.muted,
    fontSize: 10,
    marginTop: 5,
  },
  jobCard: {
    alignItems: "center",
    borderBottomColor: colors.line,
    borderBottomWidth: 1,
    flexDirection: "row",
    gap: 10,
    justifyContent: "space-between",
    paddingVertical: 13,
  },
  jobCardMain: {
    flex: 1,
  },
  jobTitle: {
    color: colors.ink,
    fontSize: 13,
    fontWeight: "800",
  },
  jobCompany: {
    color: colors.purple,
    fontSize: 11,
    fontWeight: "700",
    marginTop: 4,
  },
  jobMeta: {
    color: colors.muted,
    fontSize: 10,
    marginTop: 4,
  },
  jobApplyButton: {
    ...neoButton,
    alignItems: "center",
    backgroundColor: colors.goldPale,
    flexDirection: "row",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  jobApplyText: {
    color: colors.ink,
    fontSize: 9,
    fontWeight: "900",
    textTransform: "uppercase",
  },
  jobApplyArrow: {
    color: colors.purple,
    fontSize: 12,
  },
  jobFeedEmptyWrap: {
    backgroundColor: colors.lavender,
    borderRadius: 14,
    marginTop: 12,
    padding: 15,
  },
  jobFeedEmpty: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 19,
  },
  jobFeedEmptyLink: {
    alignSelf: "flex-start",
    marginTop: 10,
  },
  jobFeedEmptyLinkText: {
    color: colors.purple,
    fontSize: 11,
    fontWeight: "900",
  },
  offersSection: {
    backgroundColor: colors.mint,
    paddingBottom: 82,
    paddingTop: 84,
  },
  offerGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
  },
  offerGridMobile: {
    flexDirection: "column",
  },
  offerCard: {
    ...neoCard,
    backgroundColor: colors.goldPale,
    flex: 1,
    minHeight: 220,
    minWidth: 220,
    padding: 20,
  },
  offerCardPurple: {
    backgroundColor: colors.lavender,
    borderColor: colors.line,
  },
  offerCardMobile: {
    flex: 0,
    minWidth: 0,
  },
  offerMark: {
    color: colors.coral,
    fontSize: 20,
    fontWeight: "900",
  },
  offerTag: {
    alignSelf: "flex-start",
    backgroundColor: colors.white,
    borderRadius: 14,
    color: colors.purple,
    fontSize: 9,
    fontWeight: "900",
    overflow: "hidden",
    paddingHorizontal: 9,
    paddingVertical: 5,
    position: "absolute",
    right: 18,
    top: 18,
  },
  offerTitle: {
    color: colors.ink,
    fontFamily: "Raleway_700Bold",
    fontSize: 19,
    lineHeight: 25,
    marginTop: 19,
    textTransform: "uppercase",
  },
  offerDetail: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 19,
    marginTop: 7,
  },
  offerLink: {
    alignItems: "center",
    alignSelf: "flex-start",
    flexDirection: "row",
    gap: 7,
    marginTop: 17,
  },
  offerLinkText: {
    color: colors.purple,
    fontSize: 10,
    fontWeight: "900",
  },
  offerLinkArrow: {
    color: colors.purple,
    fontSize: 14,
  },
  blogSection: {
    backgroundColor: colors.pink,
    paddingHorizontal: 28,
    paddingVertical: 78,
  },
  blogSectionMobile: {
    paddingHorizontal: 18,
    paddingVertical: 58,
  },
  blogInner: {
    alignSelf: "center",
    maxWidth: 1224,
    width: "100%",
  },
  blogInnerMobile: {
    width: "100%",
  },
  blogHeader: {
    alignItems: "flex-end",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  blogHeaderMobile: {
    alignItems: "stretch",
    flexDirection: "column",
  },
  blogAllLink: {
    marginBottom: 25,
    paddingVertical: 7,
  },
  blogAllLinkText: {
    color: colors.purple,
    fontSize: 11,
    fontWeight: "900",
  },
  blogGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 18,
  },
  blogGridMobile: {
    flexDirection: "column",
  },
  blogCard: {
    ...neoCard,
    backgroundColor: colors.white,
    flex: 1,
    minWidth: 250,
    overflow: "hidden",
  },
  blogImageWrap: {
    height: 200,
    position: "relative",
  },
  blogImage: {
    height: "100%",
    width: "100%",
  },
  blogCategory: {
    backgroundColor: colors.purpleDark,
    borderColor: colors.ink,
    borderRadius: 8,
    borderWidth: 1,
    color: colors.buttonText,
    fontSize: 9,
    fontWeight: "900",
    left: 13,
    overflow: "hidden",
    paddingHorizontal: 9,
    paddingVertical: 6,
    position: "absolute",
    top: 13,
  },
  blogCardBody: {
    padding: 17,
  },
  blogTitle: {
    color: colors.ink,
    fontFamily: "Raleway_700Bold",
    fontSize: 17,
    lineHeight: 24,
    textTransform: "uppercase",
  },
  blogExcerpt: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 19,
    marginTop: 8,
    minHeight: 57,
  },
  blogAuthor: {
    borderTopColor: colors.line,
    borderTopWidth: 1,
    color: colors.purpleLight,
    fontSize: 9,
    fontWeight: "800",
    marginTop: 13,
    paddingTop: 11,
  },
  faqSection: {
    paddingBottom: 84,
    paddingTop: 88,
  },
  faqLayout: {
    flexDirection: "row",
    gap: 58,
  },
  faqLayoutMobile: {
    flexDirection: "column",
    gap: 25,
  },
  faqIntro: {
    flex: 0.9,
  },
  faqVeraCard: {
    ...neoCard,
    alignItems: "center",
    backgroundColor: colors.lavender,
    flexDirection: "row",
    gap: 12,
    marginTop: 20,
    padding: 14,
  },
  faqVeraCopy: {
    flex: 1,
  },
  faqVeraTitle: {
    color: colors.ink,
    fontFamily: "Raleway_700Bold",
    fontSize: 14,
  },
  faqVeraDetail: {
    color: colors.muted,
    fontSize: 11,
    lineHeight: 17,
    marginTop: 4,
  },
  faqList: {
    flex: 1.1,
  },
  faqItem: {
    borderBottomColor: colors.ink,
    borderBottomWidth: 2,
  },
  faqQuestion: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    justifyContent: "space-between",
    paddingVertical: 17,
  },
  faqQuestionText: {
    color: colors.ink,
    flex: 1,
    fontSize: 13,
    fontWeight: "800",
  },
  faqToggle: {
    color: colors.purple,
    fontSize: 22,
    fontWeight: "500",
  },
  faqAnswer: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 20,
    paddingBottom: 17,
    paddingRight: 30,
  },
  bottomBanner: {
    paddingHorizontal: 28,
    paddingBottom: 58,
  },
  bottomBannerInner: {
    ...neoCard,
    alignItems: "center",
    alignSelf: "center",
    borderRadius: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    maxWidth: 1168,
    minHeight: 245,
    overflow: "hidden",
    paddingHorizontal: 42,
    paddingVertical: 32,
    width: "100%",
  },
  bottomBannerInnerMobile: {
    alignItems: "flex-start",
    flexDirection: "column",
    paddingHorizontal: 24,
    paddingVertical: 27,
  },
  bottomBannerCopy: {
    maxWidth: 580,
  },
  bottomBannerEyebrow: {
    color: colors.gold,
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1.4,
  },
  bottomBannerTitle: {
    color: colors.white,
    fontFamily: "Raleway_700Bold",
    fontSize: 31,
    marginTop: 9,
    textTransform: "uppercase",
  },
  bottomBannerDetail: {
    color: "#E6DFF1",
    fontSize: 13,
    lineHeight: 21,
    marginBottom: 17,
    marginTop: 8,
  },
  bottomBannerAvatar: {
    borderColor: "rgba(255,255,255,0.5)",
    borderWidth: 4,
  },
  footer: {
    backgroundColor: colors.purpleDark,
    paddingHorizontal: 28,
    paddingTop: 50,
  },
  footerMain: {
    alignSelf: "center",
    flexDirection: "row",
    gap: 34,
    justifyContent: "space-between",
    maxWidth: 1224,
    paddingBottom: 38,
    width: "100%",
  },
  footerMainMobile: {
    flexWrap: "wrap",
    gap: 26,
  },
  footerBrandBlock: {
    flexBasis: 225,
    flexGrow: 1,
  },
  footerDescription: {
    color: "#C9C1D7",
    fontSize: 12,
    lineHeight: 19,
    marginTop: 14,
    maxWidth: 260,
  },
  footerColumn: {
    minWidth: 125,
  },
  footerHeading: {
    color: colors.gold,
    fontSize: 11,
    fontWeight: "900",
    marginBottom: 11,
  },
  footerLinkButton: {
    alignSelf: "flex-start",
    paddingVertical: 5,
  },
  footerLink: {
    color: "#E4DEEF",
    fontSize: 11,
  },
  footerBottom: {
    alignItems: "center",
    alignSelf: "center",
    borderTopColor: "rgba(255,255,255,0.16)",
    borderTopWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    maxWidth: 1224,
    minHeight: 64,
    width: "100%",
  },
  footerBottomMobile: {
    alignItems: "flex-start",
    flexDirection: "column",
    justifyContent: "center",
    paddingVertical: 14,
  },
  copyright: {
    color: "#C3BBD2",
    fontSize: 10,
  },
  footerMottoWrap: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
  },
  footerMotto: {
    color: colors.gold,
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1.2,
  },
  feedError: {
    alignItems: "center",
    alignSelf: "center",
    backgroundColor: colors.coralPale,
    borderRadius: 12,
    flexDirection: "row",
    gap: 12,
    justifyContent: "space-between",
    marginHorizontal: 20,
    marginTop: 18,
    maxWidth: 1168,
    padding: 13,
    width: "calc(100% - 40px)",
  },
  feedErrorText: {
    color: colors.purple,
    flex: 1,
    fontSize: 11,
  },
  feedErrorButton: {
    backgroundColor: colors.white,
    borderRadius: 14,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },
  feedErrorButtonText: {
    color: colors.purple,
    fontSize: 10,
    fontWeight: "900",
  },
  actionError: {
    alignSelf: "center",
    backgroundColor: colors.coralPale,
    borderRadius: 10,
    marginHorizontal: 20,
    marginTop: 10,
    maxWidth: 1168,
    padding: 11,
    width: "calc(100% - 40px)",
  },
  actionErrorText: {
    color: colors.purple,
    fontSize: 11,
  },
  });
}

const lightStyles = createStyles(lightColors);
const darkStyles = createStyles(darkColors);

function useThemeStyles() {
  return useColorScheme() === "dark" ? darkStyles : lightStyles;
}
