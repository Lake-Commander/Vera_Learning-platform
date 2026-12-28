import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import * as Linking from "expo-linking";
import { useEffect, useState, type ReactNode } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";

const colors = {
  ink: "#2B2042",
  purple: "#5834B5",
  purpleLight: "#8061D5",
  gold: "#FFCB4D",
  goldLight: "#FFF0B8",
  cream: "#FFF9EF",
  paper: "#FFFFFF",
  muted: "#71697F",
  line: "#E8E0F2",
  coral: "#FF8176",
  lavender: "#F0EAFE",
};

const learningPaths = [
  { number: "01", name: "JAMB & WAEC", detail: "Build confidence for your next exam." },
  { number: "02", name: "Professional", detail: "Prepare for career-defining qualifications." },
  { number: "03", name: "English proficiency", detail: "Strengthen your English, one skill at a time." },
  { number: "04", name: "Tech certifications", detail: "Turn practical skills into new opportunities." },
];

const features = [
  {
    icon: "01",
    title: "A plan you can actually follow",
    detail: "Vera helps turn your big goal into smaller, easier-to-tackle study steps.",
  },
  {
    icon: "02",
    title: "Practice that clicks",
    detail: "Try a quiz, spot what you know, and give the tricky bits another go.",
  },
  {
    icon: "03",
    title: "A cheer squad in your corner",
    detail: "Pick up where you left off and keep building a rhythm that fits real life.",
  },
];

function BrandMark() {
  return (
    <View style={styles.brand}>
      <View style={styles.brandEmblem}>
        <Text style={styles.brandEmblemText}>F</Text>
      </View>
      <View>
        <Text style={styles.brandName}>FANAVERA</Text>
        <Text style={styles.brandCaption}>PREP WITH VERA</Text>
      </View>
    </View>
  );
}

function VeraAvatar() {
  return (
    <View
      accessible
      accessibilityLabel="Vera, your friendly Fanavera study buddy"
      style={styles.veraAvatarCanvas}
    >
      <View style={styles.veraHairBack} />
      <View style={styles.veraBody}>
        <View style={styles.veraCollar} />
        <View style={styles.veraBadge}>
          <Text style={styles.veraBadgeText}>V</Text>
        </View>
      </View>
      <View style={styles.veraNeck} />
      <View style={styles.veraFace}>
        <View style={styles.veraEyes}>
          <View style={styles.veraEye}>
            <View style={styles.veraPupil} />
          </View>
          <View style={styles.veraEye}>
            <View style={styles.veraPupil} />
          </View>
        </View>
        <View style={styles.veraCheekLeft} />
        <View style={styles.veraCheekRight} />
        <Text style={styles.veraSmile}>⌣</Text>
      </View>
      <View style={styles.veraHairTop} />
      <View style={styles.veraHairLockLeft} />
      <View style={styles.veraHairLockRight} />
      <View style={styles.veraHairClip}>
        <Text style={styles.veraHairClipText}>✦</Text>
      </View>
    </View>
  );
}

function TextButton({
  children,
  onPress,
  light = false,
}: {
  children: ReactNode;
  onPress: () => void;
  light?: boolean;
}) {
  return (
    <TouchableOpacity
      accessibilityRole="button"
      onPress={onPress}
      style={[styles.textButton, light && styles.textButtonLight]}
    >
      {children}
    </TouchableOpacity>
  );
}

function MegaMenuLink({
  marker,
  title,
  description,
  onPress,
}: {
  marker: string;
  title: string;
  description: string;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      accessibilityRole="button"
      onPress={onPress}
      style={styles.megaMenuLink}
    >
      <View style={styles.megaMenuMarker}>
        <Text style={styles.megaMenuMarkerText}>{marker}</Text>
      </View>
      <View style={styles.megaMenuLinkCopy}>
        <Text style={styles.megaMenuLinkTitle}>{title}</Text>
        <Text style={styles.megaMenuLinkDescription}>{description}</Text>
      </View>
      <Text style={styles.megaMenuLinkArrow}>↗</Text>
    </TouchableOpacity>
  );
}

export default function WebLandingPage() {
  const { width } = useWindowDimensions();
  const isMobile = width < 720;
  const [menuOpen, setMenuOpen] = useState(false);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);

  useEffect(() => {
    if (!megaMenuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMegaMenuOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [megaMenuOpen]);

  const closeMenus = () => {
    setMenuOpen(false);
    setMegaMenuOpen(false);
  };
  const openLogin = () => {
    closeMenus();
    router.push("/(routes)/login");
  };
  const openSignup = () => {
    closeMenus();
    router.push("/(routes)/sign-up");
  };
  const openBlog = () => {
    closeMenus();
    void Linking.openURL("https://www.fanavera.com/blog");
  };
  const openOffers = () => {
    closeMenus();
    void Linking.openURL("https://www.fanavera.com/offers");
  };

  const goToSection = (section: "paths" | "experience" | "about") => {
    closeMenus();
    if (section === "paths") {
      document.getElementById("learning-paths")?.scrollIntoView({ behavior: "smooth" });
    } else if (section === "experience") {
      document.getElementById("experience")?.scrollIntoView({ behavior: "smooth" });
    } else {
      document.getElementById("about")?.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <View style={styles.page}>
      <View style={styles.announcement}>
        <Text style={styles.announcementText}>
          Big goals, little steps. Vera’s here to cheer you on!
        </Text>
        <TouchableOpacity
          accessibilityRole="button"
          onPress={() => goToSection("experience")}
          style={styles.announcementLink}
        >
          <Text style={styles.announcementLinkText}>Meet your study buddy ↗</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.header}>
        <View style={styles.headerInner}>
          <BrandMark />
          {!isMobile ? (
            <View style={styles.desktopNav}>
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityState={{ expanded: megaMenuOpen }}
                onPress={() => setMegaMenuOpen((open) => !open)}
                style={[styles.navTrigger, megaMenuOpen && styles.navTriggerActive]}
              >
                <Text style={styles.navText}>Explore</Text>
                <Text style={styles.navChevron}>{megaMenuOpen ? "⌃" : "⌄"}</Text>
              </TouchableOpacity>
              <TextButton onPress={() => goToSection("experience")}>
                <Text style={styles.navText}>How it works</Text>
              </TextButton>
              <TextButton onPress={openOffers}>
                <Text style={styles.navText}>Offers</Text>
              </TextButton>
            </View>
          ) : (
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel={menuOpen ? "Close menu" : "Open menu"}
              accessibilityState={{ expanded: menuOpen }}
              onPress={() => setMenuOpen((open) => !open)}
              style={styles.menuButton}
            >
              <Text style={styles.menuButtonText}>{menuOpen ? "×" : "☰"}</Text>
            </TouchableOpacity>
          )}
          {!isMobile ? (
            <View style={styles.headerActions}>
              <TextButton onPress={openLogin}>
                <Text style={styles.navText}>Log in</Text>
              </TextButton>
                <TouchableOpacity
                  accessibilityRole="button"
                  onPress={openSignup}
                  style={styles.headerCta}
                >
                  <Text style={styles.headerCtaText}>Get started</Text>
                </TouchableOpacity>
            </View>
          ) : null}
        </View>
        {megaMenuOpen && !isMobile ? (
          <View style={styles.megaMenu}>
            <View style={styles.megaMenuInner}>
              <View style={styles.megaMenuColumn}>
                <Text style={styles.megaMenuHeading}>LEARNING PATHS</Text>
                {learningPaths.map((path) => (
                  <MegaMenuLink
                    key={path.number}
                    marker={path.number}
                    title={path.name}
                    description={path.detail}
                    onPress={() => goToSection("paths")}
                  />
                ))}
              </View>
              <View style={styles.megaMenuColumn}>
                <Text style={styles.megaMenuHeading}>STUDY YOUR WAY</Text>
                <MegaMenuLink
                  marker="01"
                  title="Practice with purpose"
                  description="Build confidence with focused practice."
                  onPress={openSignup}
                />
                <MegaMenuLink
                  marker="02"
                  title="Study reminders"
                  description="Create a rhythm that works for you."
                  onPress={() => goToSection("about")}
                />
                <MegaMenuLink
                  marker="03"
                  title="Progress that stays with you"
                  description="Pick up where you left off."
                  onPress={openSignup}
                />
              </View>
              <View style={styles.megaMenuColumn}>
                <Text style={styles.megaMenuHeading}>INSIDE FANAVERA</Text>
                <MegaMenuLink
                  marker="↗"
                  title="Learning insights"
                  description="Read practical tips on the learning blog."
                  onPress={openBlog}
                />
                <MegaMenuLink
                  marker="✦"
                  title="Featured offers"
                  description="See current learning offers."
                  onPress={openOffers}
                />
                <MegaMenuLink
                  marker="i"
                  title="How it works"
                  description="Get to know the Fanavera approach."
                  onPress={() => goToSection("experience")}
                />
              </View>
              <View style={styles.megaMenuFeature}>
                <View style={styles.megaMenuFeatureEmblem}>
                  <Text style={styles.megaMenuFeatureStar}>✦</Text>
                </View>
                <Text style={styles.megaMenuFeatureEyebrow}>YOUR NEXT CHAPTER</Text>
                <Text style={styles.megaMenuFeatureTitle}>
                  Make room for what’s possible.
                </Text>
                <Text style={styles.megaMenuFeatureDescription}>
                  Find a learning path that meets you where you are.
                </Text>
                <TouchableOpacity
                  accessibilityRole="button"
                  onPress={openSignup}
                  style={styles.megaMenuFeatureButton}
                >
                  <Text style={styles.megaMenuFeatureButtonText}>Get started</Text>
                  <Text style={styles.megaMenuFeatureArrow}>→</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        ) : null}
        {isMobile && menuOpen ? (
          <View style={styles.mobileMenu}>
            <Text style={styles.megaMenuHeading}>LEARNING PATHS</Text>
            <View style={styles.mobileMenuGrid}>
              {learningPaths.map((path) => (
                <MegaMenuLink
                  key={path.number}
                  marker={path.number}
                  title={path.name}
                  description={path.detail}
                  onPress={() => goToSection("paths")}
                />
              ))}
            </View>
            <Text style={[styles.megaMenuHeading, styles.mobileMenuSection]}>
              STUDY & RESOURCES
            </Text>
            <View style={styles.mobileMenuGrid}>
              <MegaMenuLink
                marker="01"
                title="Study reminders"
                description="Build a steady rhythm."
                onPress={() => goToSection("about")}
              />
              <MegaMenuLink
                marker="02"
                title="Learning insights"
                description="Read the Fanavera blog."
                onPress={openBlog}
              />
              <MegaMenuLink
                marker="03"
                title="How it works"
                description="Explore the learning approach."
                onPress={() => goToSection("experience")}
              />
              <MegaMenuLink
                marker="04"
                title="Offers"
                description="Browse featured offers."
                onPress={openOffers}
              />
            </View>
            <View style={styles.mobileMenuActions}>
              <TextButton onPress={openLogin}>
                <Text style={styles.navText}>Log in</Text>
              </TextButton>
            <TouchableOpacity
              accessibilityRole="button"
              onPress={openSignup}
              style={styles.headerCta}
            >
              <Text style={styles.headerCtaText}>Get started</Text>
            </TouchableOpacity>
            </View>
          </View>
        ) : null}
      </View>
      {megaMenuOpen && !isMobile ? (
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Close explore menu"
          onPress={() => setMegaMenuOpen(false)}
          style={styles.megaMenuBackdrop}
        />
      ) : null}

      <ScrollView>
        <LinearGradient
          colors={["#6943C8", "#5834B5", "#45278D"]}
          style={styles.hero}
        >
          <View style={[styles.heroInner, isMobile && styles.heroInnerMobile]}>
            <View style={[styles.heroCopy, isMobile && styles.heroCopyMobile]}>
              <View style={styles.eyebrow}>
                <View style={styles.eyebrowDot} />
                <Text style={styles.eyebrowText}>YOUR VERY OWN STUDY SIDEKICK</Text>
              </View>
              <Text style={[styles.heroTitle, isMobile && styles.heroTitleMobile]}>
                Big goals?{"\n"}
                <Text style={styles.heroTitleGold}>Vera’s got you.</Text>
              </Text>
              <Text style={styles.heroDescription}>
                Meet Vera: your cheerful guide to exam prep, little wins, and
                those “wait, I actually know this!” moments.
              </Text>
              <View style={[styles.heroActions, isMobile && styles.heroActionsMobile]}>
                <TouchableOpacity
                  accessibilityRole="button"
                  onPress={openSignup}
                  style={styles.primaryButton}
                >
                  <Text style={styles.primaryButtonText}>Pick your prep path</Text>
                  <Text style={styles.primaryButtonArrow}>✦</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  accessibilityRole="button"
                  onPress={() => goToSection("experience")}
                  style={styles.secondaryButton}
                >
                  <Text style={styles.secondaryButtonText}>How Vera helps</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.heroNote}>
                <View style={styles.noteRule} />
                <Text style={styles.heroNoteText}>
                  No pressure. Just progress, one tiny win at a time.
                </Text>
              </View>
            </View>

            <View style={[styles.heroArtWrap, isMobile && styles.heroArtWrapMobile]}>
              <View style={styles.veraHalo} />
              <Text style={[styles.veraSparkle, styles.veraSparkleOne]}>✦</Text>
              <Text style={[styles.veraSparkle, styles.veraSparkleTwo]}>✧</Text>
              <View style={styles.veraSpeechBubble}>
                <Text style={styles.veraSpeechTitle}>Hi, I’m Vera!</Text>
                <Text style={styles.veraSpeechText}>Ready to make studying feel easier?</Text>
              </View>
              <VeraAvatar />
              <View style={styles.floatingCard}>
                <View style={styles.floatingCardIcon}>
                  <Text style={styles.floatingCardIconText}>★</Text>
                </View>
                <View style={styles.floatingCardCopy}>
                  <Text style={styles.floatingCardLabel}>VERA’S GAME PLAN</Text>
                  <Text style={styles.floatingCardTitle}>Tiny steps. Big wins!</Text>
                </View>
                <Text style={styles.floatingCardArrow}>🎉</Text>
              </View>
              <View style={styles.heroArtCaption}>
                <Text style={styles.heroArtCaptionTitle}>Vera’s on your team.</Text>
                <Text style={styles.heroArtCaptionText}>
                  Your goals. Your pace. Your cheer squad.
                </Text>
              </View>
            </View>
          </View>
          <View style={styles.heroBottomLine} />
        </LinearGradient>

        <View
          nativeID="learning-paths"
          style={[styles.section, styles.pathsSection]}
        >
          <View style={styles.sectionHeading}>
            <Text style={styles.sectionEyebrow}>PICK YOUR QUEST</Text>
            <Text style={[styles.sectionTitle, isMobile && styles.sectionTitleMobile]}>
              What are we getting ready for?
            </Text>
            <Text style={styles.sectionDescription}>
              Choose your big goal. Vera will help you figure out the next little step.
            </Text>
          </View>
          <View style={[styles.pathsGrid, isMobile && styles.pathsGridMobile]}>
            {learningPaths.map((path) => (
              <TouchableOpacity
                accessibilityRole="button"
                key={path.number}
                onPress={openSignup}
                style={[
                  styles.pathCard,
                  path.number === "01" && styles.pathCardLavender,
                  path.number === "02" && styles.pathCardLemon,
                  path.number === "03" && styles.pathCardPeach,
                  path.number === "04" && styles.pathCardMint,
                  isMobile && styles.pathCardMobile,
                ]}
              >
                <View style={styles.pathCardTop}>
                  <Text style={styles.pathNumber}>{path.number}</Text>
                  <Text style={styles.pathArrow}>↗</Text>
                </View>
                <Text style={styles.pathName}>{path.name}</Text>
                <Text style={styles.pathDetail}>{path.detail}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={[styles.spotlightWrap, isMobile && styles.spotlightWrapMobile]}>
          <View style={[styles.spotlight, isMobile && styles.spotlightMobile]}>
            <View style={styles.spotlightBadge}>
              <Text style={styles.spotlightBadgeText}>VERA’S PICK OF THE WEEK</Text>
            </View>
            <View style={styles.spotlightCopy}>
              <Text style={styles.spotlightTitle}>
                Make your next study session a good one.
              </Text>
              <Text style={styles.spotlightDescription}>
                Find a focused practice or helpful resource for your next small win.
              </Text>
            </View>
            <TouchableOpacity
              accessibilityRole="button"
              onPress={openOffers}
              style={styles.spotlightButton}
            >
              <Text style={styles.spotlightButtonText}>See what’s featured</Text>
              <Text style={styles.spotlightButtonArrow}>→</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.adDisclosure}>
            Promoted placements may include Fanavera offers and partner advertisements.
          </Text>
        </View>

        <View
          nativeID="experience"
          style={[
            styles.section,
            styles.experienceSection,
            isMobile && styles.experienceSectionMobile,
          ]}
        >
          <View style={[styles.experienceIntro, isMobile && styles.experienceIntroMobile]}>
            <Text style={styles.sectionEyebrow}>STUDY SMARTER, NOT LONGER</Text>
            <Text style={[styles.sectionTitle, isMobile && styles.sectionTitleMobile]}>
              A little structure. A lot of “I’ve got this.”
            </Text>
            <Text style={styles.sectionDescription}>
              Vera helps make exam prep feel less like a mountain and more like
              a bunch of doable little steps.
            </Text>
            <TouchableOpacity
              accessibilityRole="button"
              onPress={openSignup}
              style={styles.inlineLink}
            >
              <Text style={styles.inlineLinkText}>See how Vera helps</Text>
              <Text style={styles.inlineLinkArrow}>→</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.featureList}>
            {features.map((feature) => (
              <View key={feature.icon} style={styles.featureRow}>
                <View style={styles.featureNumber}>
                  <Text style={styles.featureNumberText}>{feature.icon}</Text>
                </View>
                <View style={styles.featureCopy}>
                  <Text style={styles.featureTitle}>{feature.title}</Text>
                  <Text style={styles.featureDetail}>{feature.detail}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        <View nativeID="about" style={styles.reminderSection}>
          <View style={[styles.reminderInner, isMobile && styles.reminderInnerMobile]}>
            <View style={styles.reminderOrnament}>
              <Text style={styles.reminderOrnamentText}>✦</Text>
            </View>
            <View style={styles.reminderCopy}>
              <Text style={styles.reminderEyebrow}>VERA’S GENTLE NUDGE</Text>
              <Text style={[styles.reminderTitle, isMobile && styles.reminderTitleMobile]}>
                Your next tiny win{"\n"}is waiting.
              </Text>
              <Text style={styles.reminderDescription}>
                Life gets busy. Vera’s here to help you keep a friendly study
                rhythm with flexible practice and gentle reminders.
              </Text>
            </View>
            <View style={styles.reminderPanel}>
              <Text style={styles.reminderPanelLabel}>A GENTLE NUDGE</Text>
              <View style={styles.reminderPanelDivider} />
              <Text style={styles.reminderPanelTitle}>Just one little step?</Text>
              <Text style={styles.reminderPanelText}>
                A quick practice today can make tomorrow feel easier.
              </Text>
              <View style={styles.reminderPanelFooter}>
                <View style={styles.reminderPanelDot} />
                <Text style={styles.reminderPanelFooterText}>VERA BELIEVES IN YOU</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.finalCta}>
          <Text style={styles.finalCtaEyebrow}>READY, FUTURE LEGEND?</Text>
          <Text style={[styles.finalCtaTitle, isMobile && styles.finalCtaTitleMobile]}>
            Let’s make your next win happen.
          </Text>
          <Text style={styles.finalCtaDescription}>
            Vera’s ready when you are. Pick a path and let’s get going!
          </Text>
          <TouchableOpacity
            accessibilityRole="button"
            onPress={openSignup}
            style={styles.finalCtaButton}
          >
            <Text style={styles.finalCtaButtonText}>Let’s do this</Text>
            <Text style={styles.finalCtaButtonArrow}>✦</Text>
          </TouchableOpacity>
        </View>
      <View style={styles.footer}>
        <View style={[styles.footerMain, isMobile && styles.footerMainMobile]}>
          <View style={styles.footerBrandBlock}>
            <BrandMark />
            <Text style={styles.footerDescription}>
              Big goals, little steps, and Vera cheering you on.
            </Text>
          </View>
          <View style={styles.footerColumn}>
            <Text style={styles.footerHeading}>Explore</Text>
            <TextButton onPress={() => goToSection("paths")}>
              <Text style={styles.footerLink}>Learning paths</Text>
            </TextButton>
            <TextButton onPress={openOffers}>
              <Text style={styles.footerLink}>Offers</Text>
            </TextButton>
          </View>
          <View style={styles.footerColumn}>
            <Text style={styles.footerHeading}>Resources</Text>
            <TextButton onPress={openBlog}>
              <Text style={styles.footerLink}>Learning insights</Text>
            </TextButton>
            <TextButton onPress={() => goToSection("experience")}>
              <Text style={styles.footerLink}>How it works</Text>
            </TextButton>
          </View>
          <View style={styles.footerColumn}>
            <Text style={styles.footerHeading}>Your account</Text>
            <TextButton onPress={openLogin}>
              <Text style={styles.footerLink}>Log in</Text>
            </TextButton>
            <TextButton onPress={openSignup}>
              <Text style={styles.footerLink}>Create an account</Text>
            </TextButton>
          </View>
        </View>
        <View style={[styles.footerBottom, isMobile && styles.footerBottomMobile]}>
          <Text style={styles.copyright}>
            © {new Date().getFullYear()} Fanavera Prep. Learn with purpose.
          </Text>
          <Text style={styles.footerMotto}>YOU’VE GOT THIS ✦</Text>
        </View>
      </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    backgroundColor: colors.cream,
    flex: 1,
  },
  announcement: {
    alignItems: "center",
    backgroundColor: colors.purple,
    flexDirection: "row",
    justifyContent: "center",
    minHeight: 36,
    paddingHorizontal: 16,
    paddingVertical: 7,
  },
  announcementText: {
    color: colors.paper,
    fontSize: 12,
    textAlign: "center",
  },
  announcementLink: {
    marginLeft: 10,
  },
  announcementLinkText: {
    color: colors.gold,
    fontSize: 12,
    fontWeight: "700",
  },
  header: {
    backgroundColor: colors.cream,
    borderBottomColor: colors.line,
    borderBottomWidth: 1,
    position: "relative",
    zIndex: 5,
  },
  headerInner: {
    alignItems: "center",
    alignSelf: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    maxWidth: 1240,
    minHeight: 82,
    paddingHorizontal: 28,
    width: "100%",
  },
  brand: {
    alignItems: "center",
    flexDirection: "row",
    gap: 10,
  },
  brandEmblem: {
    alignItems: "center",
    backgroundColor: colors.purple,
    borderColor: colors.purple,
    borderRadius: 22,
    borderWidth: 1.5,
    height: 42,
    justifyContent: "center",
    width: 42,
  },
  brandEmblemText: {
    color: colors.gold,
    fontFamily: "Raleway_700Bold",
    fontSize: 21,
  },
  brandName: {
    color: colors.ink,
    fontFamily: "Raleway_700Bold",
    fontSize: 15,
    letterSpacing: 1.6,
  },
  brandCaption: {
    color: colors.purpleLight,
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 3,
    marginTop: 1,
  },
  desktopNav: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
  },
  navTrigger: {
    alignItems: "center",
    borderRadius: 7,
    flexDirection: "row",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  navTriggerActive: {
    backgroundColor: colors.goldLight,
  },
  navChevron: {
    color: colors.gold,
    fontSize: 17,
    fontWeight: "700",
  },
  textButton: {
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  textButtonLight: {
    borderColor: "rgba(255,255,255,0.28)",
    borderRadius: 7,
    borderWidth: 1,
  },
  navText: {
    color: colors.ink,
    fontSize: 14,
    fontWeight: "600",
  },
  headerActions: {
    alignItems: "center",
    flexDirection: "row",
    gap: 14,
  },
  headerCta: {
    backgroundColor: colors.gold,
    borderRadius: 24,
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  headerCtaText: {
    color: colors.ink,
    fontSize: 14,
    fontWeight: "700",
  },
  menuButton: {
    alignItems: "center",
    borderColor: colors.purpleLight,
    borderRadius: 14,
    borderWidth: 1,
    height: 42,
    justifyContent: "center",
    width: 44,
  },
  menuButtonText: {
    color: colors.purple,
    fontSize: 22,
  },
  megaMenuBackdrop: {
    backgroundColor: "rgba(25, 16, 39, 0.34)",
    bottom: 0,
    left: 0,
    position: "absolute",
    right: 0,
    top: 118,
    zIndex: 4,
  },
  megaMenu: {
    left: 0,
    paddingHorizontal: 28,
    position: "absolute",
    right: 0,
    top: 82,
    zIndex: 6,
  },
  megaMenuInner: {
    alignSelf: "center",
    backgroundColor: colors.paper,
    borderColor: colors.line,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 18,
    maxWidth: 1184,
    padding: 22,
    shadowColor: colors.ink,
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.18,
    shadowRadius: 32,
    width: "100%",
  },
  megaMenuColumn: {
    flex: 1,
    minWidth: 190,
  },
  megaMenuHeading: {
    color: colors.gold,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.5,
    marginBottom: 10,
  },
  megaMenuLink: {
    alignItems: "center",
    borderRadius: 9,
    flexDirection: "row",
    gap: 10,
    marginBottom: 4,
    minHeight: 62,
    paddingHorizontal: 7,
    paddingVertical: 7,
  },
  megaMenuMarker: {
    alignItems: "center",
    backgroundColor: colors.goldLight,
    borderRadius: 8,
    height: 34,
    justifyContent: "center",
    width: 34,
  },
  megaMenuMarkerText: {
    color: colors.purple,
    fontSize: 11,
    fontWeight: "700",
  },
  megaMenuLinkCopy: {
    flex: 1,
  },
  megaMenuLinkTitle: {
    color: colors.ink,
    fontSize: 13,
    fontWeight: "700",
  },
  megaMenuLinkDescription: {
    color: colors.muted,
    fontSize: 11,
    lineHeight: 16,
    marginTop: 3,
  },
  megaMenuLinkArrow: {
    color: colors.gold,
    fontSize: 16,
    marginLeft: 2,
  },
  megaMenuFeature: {
    backgroundColor: colors.purple,
    borderRadius: 11,
    flexBasis: 210,
    flexGrow: 0,
    justifyContent: "center",
    padding: 18,
  },
  megaMenuFeatureEmblem: {
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.12)",
    borderColor: "rgba(214,173,84,0.5)",
    borderRadius: 22,
    borderWidth: 1,
    height: 42,
    justifyContent: "center",
    marginBottom: 14,
    width: 42,
  },
  megaMenuFeatureStar: {
    color: colors.gold,
    fontSize: 20,
  },
  megaMenuFeatureEyebrow: {
    color: colors.gold,
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.3,
  },
  megaMenuFeatureTitle: {
    color: colors.paper,
    fontFamily: "Raleway_700Bold",
    fontSize: 19,
    lineHeight: 25,
    marginTop: 8,
  },
  megaMenuFeatureDescription: {
    color: "#E0D9E8",
    fontSize: 12,
    lineHeight: 18,
    marginTop: 8,
  },
  megaMenuFeatureButton: {
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: colors.gold,
    borderRadius: 7,
    flexDirection: "row",
    gap: 12,
    marginTop: 16,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  megaMenuFeatureButtonText: {
    color: colors.ink,
    fontSize: 12,
    fontWeight: "700",
  },
  megaMenuFeatureArrow: {
    color: colors.ink,
    fontSize: 15,
  },
  mobileMenu: {
    backgroundColor: colors.cream,
    borderTopColor: colors.line,
    borderTopWidth: 1,
    padding: 14,
  },
  mobileMenuGrid: {
    flexDirection: "column",
  },
  mobileMenuSection: {
    marginTop: 14,
  },
  mobileMenuActions: {
    alignItems: "center",
    borderTopColor: colors.line,
    borderTopWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
    paddingTop: 12,
  },
  hero: {
    minHeight: 610,
    overflow: "hidden",
    paddingHorizontal: 28,
    paddingBottom: 46,
    paddingTop: 54,
    position: "relative",
  },
  heroInner: {
    alignItems: "center",
    alignSelf: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    maxWidth: 1184,
    minHeight: 480,
    width: "100%",
  },
  heroInnerMobile: {
    alignItems: "stretch",
    flexDirection: "column",
  },
  heroCopy: {
    flex: 1,
    maxWidth: 590,
    paddingBottom: 52,
    paddingRight: 20,
  },
  heroCopyMobile: {
    paddingBottom: 12,
    paddingRight: 0,
  },
  eyebrow: {
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.12)",
    borderRadius: 18,
    flexDirection: "row",
    gap: 9,
    marginBottom: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  eyebrowDot: {
    backgroundColor: colors.gold,
    borderRadius: 5,
    height: 7,
    width: 7,
  },
  eyebrowText: {
    color: colors.gold,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.1,
  },
  heroTitle: {
    color: colors.paper,
    fontFamily: "Raleway_700Bold",
    fontSize: 64,
    lineHeight: 72,
  },
  heroTitleMobile: {
    fontSize: 45,
    lineHeight: 53,
  },
  heroTitleGold: {
    color: colors.gold,
  },
  heroDescription: {
    color: "#F4EFFC",
    fontSize: 17,
    lineHeight: 28,
    marginTop: 18,
    maxWidth: 510,
  },
  heroActions: {
    alignItems: "center",
    flexDirection: "row",
    gap: 13,
    marginTop: 28,
  },
  heroActionsMobile: {
    alignItems: "stretch",
    flexDirection: "column",
  },
  primaryButton: {
    alignItems: "center",
    backgroundColor: colors.gold,
    borderRadius: 26,
    flexDirection: "row",
    gap: 12,
    justifyContent: "center",
    minHeight: 52,
    paddingHorizontal: 20,
    shadowColor: "#2B164F",
    shadowOffset: { width: 0, height: 7 },
    shadowOpacity: 0.24,
    shadowRadius: 12,
  },
  primaryButtonText: {
    color: colors.ink,
    fontSize: 14,
    fontWeight: "700",
  },
  primaryButtonArrow: {
    color: colors.ink,
    fontSize: 18,
  },
  secondaryButton: {
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.12)",
    borderColor: "rgba(255,255,255,0.48)",
    borderRadius: 26,
    borderWidth: 1,
    justifyContent: "center",
    minHeight: 52,
    paddingHorizontal: 18,
  },
  secondaryButtonText: {
    color: colors.paper,
    fontSize: 14,
    fontWeight: "600",
  },
  heroNote: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    marginTop: 30,
  },
  noteRule: {
    backgroundColor: colors.gold,
    height: 1,
    width: 30,
  },
  heroNoteText: {
    color: "#C9BFD4",
    fontSize: 12,
  },
  heroArtWrap: {
    alignItems: "center",
    height: 430,
    justifyContent: "center",
    marginLeft: 18,
    position: "relative",
    width: 440,
  },
  heroArtWrapMobile: {
    alignSelf: "center",
    height: 370,
    marginLeft: 0,
    marginTop: 18,
    maxWidth: 440,
    width: "100%",
  },
  veraHalo: {
    backgroundColor: "#FFCF66",
    borderRadius: 170,
    height: 320,
    position: "absolute",
    top: 52,
    width: 320,
  },
  veraSparkle: {
    color: colors.gold,
    fontSize: 42,
    position: "absolute",
    zIndex: 1,
  },
  veraSparkleOne: {
    left: 36,
    top: 52,
  },
  veraSparkleTwo: {
    color: colors.coral,
    fontSize: 32,
    right: 34,
    top: 174,
  },
  veraSpeechBubble: {
    backgroundColor: colors.paper,
    borderColor: colors.purple,
    borderRadius: 20,
    borderWidth: 2,
    maxWidth: 180,
    paddingHorizontal: 15,
    paddingVertical: 12,
    position: "absolute",
    right: 2,
    shadowColor: colors.ink,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    top: 10,
    zIndex: 2,
  },
  veraSpeechTitle: {
    color: colors.purple,
    fontFamily: "Raleway_700Bold",
    fontSize: 15,
  },
  veraSpeechText: {
    color: colors.muted,
    fontSize: 11,
    lineHeight: 16,
    marginTop: 4,
  },
  veraAvatarCanvas: {
    height: 300,
    position: "relative",
    width: 280,
    zIndex: 1,
  },
  veraHairBack: {
    backgroundColor: "#33214C",
    borderRadius: 94,
    height: 190,
    left: 44,
    position: "absolute",
    top: 39,
    width: 190,
  },
  veraBody: {
    alignItems: "center",
    backgroundColor: "#7761D1",
    borderColor: "#5438A8",
    borderRadius: 86,
    borderWidth: 3,
    bottom: 0,
    height: 140,
    left: 37,
    position: "absolute",
    width: 206,
  },
  veraCollar: {
    backgroundColor: colors.gold,
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
    height: 27,
    position: "absolute",
    top: 0,
    width: 64,
  },
  veraBadge: {
    alignItems: "center",
    backgroundColor: colors.gold,
    borderColor: "#FFF4D5",
    borderRadius: 18,
    borderWidth: 2,
    height: 36,
    justifyContent: "center",
    position: "absolute",
    top: 64,
    width: 36,
  },
  veraBadgeText: {
    color: colors.purple,
    fontFamily: "Raleway_700Bold",
    fontSize: 17,
  },
  veraNeck: {
    backgroundColor: "#E6A27D",
    borderRadius: 18,
    height: 42,
    left: 110,
    position: "absolute",
    top: 169,
    width: 56,
  },
  veraFace: {
    backgroundColor: "#F5BC98",
    borderRadius: 78,
    height: 164,
    left: 58,
    position: "absolute",
    top: 54,
    width: 164,
  },
  veraEyes: {
    flexDirection: "row",
    justifyContent: "space-between",
    left: 39,
    position: "absolute",
    top: 65,
    width: 86,
  },
  veraEye: {
    alignItems: "center",
    backgroundColor: colors.paper,
    borderRadius: 13,
    height: 28,
    justifyContent: "center",
    width: 24,
  },
  veraPupil: {
    backgroundColor: "#38234D",
    borderRadius: 6,
    height: 12,
    width: 10,
  },
  veraCheekLeft: {
    backgroundColor: "rgba(255,129,118,0.65)",
    borderRadius: 9,
    height: 12,
    left: 19,
    position: "absolute",
    top: 103,
    width: 20,
  },
  veraCheekRight: {
    backgroundColor: "rgba(255,129,118,0.65)",
    borderRadius: 9,
    height: 12,
    position: "absolute",
    right: 19,
    top: 103,
    width: 20,
  },
  veraSmile: {
    color: "#673C51",
    fontSize: 27,
    left: 70,
    lineHeight: 30,
    position: "absolute",
    top: 96,
  },
  veraHairTop: {
    backgroundColor: "#33214C",
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 26,
    borderTopLeftRadius: 86,
    borderTopRightRadius: 86,
    height: 61,
    left: 52,
    position: "absolute",
    top: 40,
    width: 174,
  },
  veraHairLockLeft: {
    backgroundColor: "#33214C",
    borderRadius: 24,
    height: 72,
    left: 42,
    position: "absolute",
    top: 96,
    width: 43,
  },
  veraHairLockRight: {
    backgroundColor: "#33214C",
    borderRadius: 24,
    height: 67,
    position: "absolute",
    right: 34,
    top: 102,
    width: 43,
  },
  veraHairClip: {
    alignItems: "center",
    backgroundColor: colors.gold,
    borderColor: colors.paper,
    borderRadius: 13,
    borderWidth: 2,
    height: 27,
    justifyContent: "center",
    left: 190,
    position: "absolute",
    top: 53,
    width: 27,
  },
  veraHairClipText: {
    color: colors.purple,
    fontSize: 15,
  },
  floatingCard: {
    alignItems: "center",
    backgroundColor: colors.paper,
    borderColor: colors.goldLight,
    borderRadius: 18,
    borderWidth: 1,
    bottom: 60,
    flexDirection: "row",
    left: 0,
    padding: 13,
    position: "absolute",
    shadowColor: "#140C20",
    shadowOffset: { width: 0, height: 7 },
    shadowOpacity: 0.22,
    shadowRadius: 20,
    zIndex: 3,
  },
  floatingCardIcon: {
    alignItems: "center",
    backgroundColor: colors.goldLight,
    borderRadius: 8,
    height: 36,
    justifyContent: "center",
    width: 36,
  },
  floatingCardIconText: {
    color: colors.purple,
    fontSize: 19,
  },
  floatingCardCopy: {
    marginLeft: 10,
  },
  floatingCardLabel: {
    color: colors.muted,
    fontSize: 8,
    fontWeight: "700",
    letterSpacing: 1.2,
  },
  floatingCardTitle: {
    color: colors.ink,
    fontSize: 13,
    fontWeight: "700",
    marginTop: 3,
  },
  floatingCardArrow: {
    color: colors.gold,
    fontSize: 20,
    marginLeft: 12,
  },
  heroArtCaption: {
    bottom: 8,
    position: "absolute",
    right: 0,
  },
  heroArtCaptionTitle: {
    color: colors.paper,
    fontFamily: "Raleway_700Bold",
    fontSize: 14,
    textAlign: "right",
  },
  heroArtCaptionText: {
    color: "#C9BFD4",
    fontSize: 11,
    marginTop: 4,
    textAlign: "right",
  },
  heroBottomLine: {
    backgroundColor: colors.coral,
    bottom: 0,
    height: 6,
    left: 0,
    position: "absolute",
    right: 0,
  },
  section: {
    alignSelf: "center",
    maxWidth: 1184,
    paddingHorizontal: 28,
    width: "100%",
  },
  pathsSection: {
    paddingBottom: 82,
    paddingTop: 78,
  },
  sectionHeading: {
    alignItems: "center",
    marginBottom: 34,
    textAlign: "center",
  },
  sectionEyebrow: {
    color: colors.purpleLight,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 2,
    marginBottom: 13,
  },
  sectionTitle: {
    color: colors.ink,
    fontFamily: "Raleway_700Bold",
    fontSize: 36,
    textAlign: "center",
  },
  sectionTitleMobile: {
    fontSize: 29,
    lineHeight: 38,
  },
  sectionDescription: {
    color: colors.muted,
    fontSize: 15,
    lineHeight: 25,
    marginTop: 12,
    maxWidth: 570,
    textAlign: "center",
  },
  pathsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
    justifyContent: "center",
  },
  pathsGridMobile: {
    flexDirection: "column",
  },
  pathCard: {
    backgroundColor: colors.paper,
    borderColor: "rgba(88,52,181,0.1)",
    borderRadius: 20,
    borderWidth: 2,
    flexBasis: "22%",
    flexGrow: 1,
    minHeight: 185,
    padding: 20,
    shadowColor: colors.purple,
    shadowOffset: { width: 0, height: 7 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
  },
  pathCardLavender: {
    backgroundColor: colors.lavender,
  },
  pathCardLemon: {
    backgroundColor: "#FFF3C8",
  },
  pathCardPeach: {
    backgroundColor: "#FFE9E3",
  },
  pathCardMint: {
    backgroundColor: "#E1F6E8",
  },
  pathCardMobile: {
    flexBasis: "auto",
    minHeight: 150,
  },
  pathCardTop: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  pathNumber: {
    color: colors.gold,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
  },
  pathArrow: {
    color: colors.purpleLight,
    fontSize: 18,
  },
  pathName: {
    color: colors.ink,
    fontFamily: "Raleway_700Bold",
    fontSize: 18,
    marginTop: 27,
  },
  pathDetail: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 21,
    marginTop: 8,
  },
  spotlightWrap: {
    alignSelf: "center",
    maxWidth: 1184,
    paddingHorizontal: 28,
    width: "100%",
  },
  spotlightWrapMobile: {
    paddingHorizontal: 18,
  },
  spotlight: {
    alignItems: "center",
    backgroundColor: "#FFF0CE",
    borderColor: "#FFD77E",
    borderRadius: 22,
    borderWidth: 2,
    flexDirection: "row",
    gap: 24,
    padding: 27,
  },
  spotlightMobile: {
    alignItems: "flex-start",
    flexDirection: "column",
    gap: 16,
    padding: 20,
  },
  spotlightBadge: {
    alignSelf: "flex-start",
    backgroundColor: colors.goldLight,
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  spotlightBadgeText: {
    color: colors.purple,
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.1,
  },
  spotlightCopy: {
    flex: 1,
  },
  spotlightTitle: {
    color: colors.ink,
    fontFamily: "Raleway_700Bold",
    fontSize: 21,
  },
  spotlightDescription: {
    color: "#625A68",
    fontSize: 13,
    lineHeight: 21,
    marginTop: 7,
    maxWidth: 560,
  },
  spotlightButton: {
    alignItems: "center",
    backgroundColor: colors.purple,
    borderRadius: 22,
    flexDirection: "row",
    gap: 10,
    justifyContent: "center",
    minHeight: 46,
    paddingHorizontal: 16,
  },
  spotlightButtonText: {
    color: colors.paper,
    fontSize: 12,
    fontWeight: "700",
  },
  spotlightButtonArrow: {
    color: colors.gold,
    fontSize: 17,
  },
  adDisclosure: {
    color: colors.muted,
    fontSize: 10,
    marginTop: 8,
    textAlign: "right",
  },
  experienceSection: {
    alignItems: "center",
    flexDirection: "row",
    gap: 70,
    paddingBottom: 90,
    paddingTop: 100,
  },
  experienceSectionMobile: {
    alignItems: "stretch",
    flexDirection: "column",
    gap: 0,
    paddingBottom: 60,
    paddingTop: 70,
  },
  experienceIntro: {
    flex: 1,
  },
  experienceIntroMobile: {
    marginBottom: 35,
  },
  featureList: {
    flex: 1,
  },
  featureRow: {
    alignItems: "flex-start",
    borderBottomColor: colors.line,
    borderBottomWidth: 1,
    flexDirection: "row",
    gap: 16,
    paddingVertical: 22,
  },
  featureNumber: {
    alignItems: "center",
    backgroundColor: colors.goldLight,
    borderRadius: 20,
    height: 38,
    justifyContent: "center",
    width: 38,
  },
  featureNumberText: {
    color: colors.purple,
    fontSize: 10,
    fontWeight: "700",
  },
  featureCopy: {
    flex: 1,
  },
  featureTitle: {
    color: colors.ink,
    fontFamily: "Raleway_700Bold",
    fontSize: 17,
  },
  featureDetail: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 21,
    marginTop: 7,
  },
  inlineLink: {
    alignItems: "center",
    alignSelf: "flex-start",
    flexDirection: "row",
    gap: 10,
    marginTop: 24,
    paddingVertical: 7,
  },
  inlineLinkText: {
    color: colors.purple,
    fontSize: 14,
    fontWeight: "700",
  },
  inlineLinkArrow: {
    color: colors.gold,
    fontSize: 19,
  },
  reminderSection: {
    backgroundColor: colors.lavender,
    paddingHorizontal: 28,
    paddingVertical: 70,
  },
  reminderInner: {
    alignItems: "center",
    alignSelf: "center",
    flexDirection: "row",
    gap: 60,
    maxWidth: 1128,
    width: "100%",
  },
  reminderInnerMobile: {
    alignItems: "stretch",
    flexDirection: "column",
    gap: 30,
  },
  reminderOrnament: {
    alignItems: "center",
    backgroundColor: colors.coral,
    borderColor: colors.paper,
    borderRadius: 56,
    borderWidth: 3,
    height: 112,
    justifyContent: "center",
    width: 112,
  },
  reminderOrnamentText: {
    color: colors.gold,
    fontSize: 45,
  },
  reminderCopy: {
    flex: 1,
  },
  reminderEyebrow: {
    color: colors.purpleLight,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.6,
  },
  reminderTitle: {
    color: colors.ink,
    fontFamily: "Raleway_700Bold",
    fontSize: 34,
    lineHeight: 43,
    marginTop: 12,
  },
  reminderTitleMobile: {
    fontSize: 30,
  },
  reminderDescription: {
    color: "#6C6573",
    fontSize: 14,
    lineHeight: 23,
    marginTop: 12,
    maxWidth: 480,
  },
  reminderPanel: {
    backgroundColor: colors.paper,
    borderColor: "#DAD0F0",
    borderRadius: 20,
    borderWidth: 2,
    maxWidth: 300,
    padding: 22,
    width: "100%",
  },
  reminderPanelLabel: {
    color: colors.gold,
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.5,
  },
  reminderPanelDivider: {
    backgroundColor: colors.line,
    height: 1,
    marginVertical: 13,
  },
  reminderPanelTitle: {
    color: colors.ink,
    fontFamily: "Raleway_700Bold",
    fontSize: 17,
  },
  reminderPanelText: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 19,
    marginTop: 8,
  },
  reminderPanelFooter: {
    alignItems: "center",
    borderTopColor: colors.line,
    borderTopWidth: 1,
    flexDirection: "row",
    gap: 7,
    marginTop: 16,
    paddingTop: 13,
  },
  reminderPanelDot: {
    backgroundColor: colors.gold,
    borderRadius: 4,
    height: 7,
    width: 7,
  },
  reminderPanelFooterText: {
    color: colors.purpleLight,
    fontSize: 8,
    fontWeight: "700",
    letterSpacing: 1,
  },
  finalCta: {
    alignItems: "center",
    backgroundColor: colors.goldLight,
    paddingHorizontal: 24,
    paddingVertical: 82,
  },
  finalCtaEyebrow: {
    color: colors.gold,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.8,
    textAlign: "center",
  },
  finalCtaTitle: {
    color: colors.ink,
    fontFamily: "Raleway_700Bold",
    fontSize: 37,
    marginTop: 15,
    textAlign: "center",
  },
  finalCtaTitleMobile: {
    fontSize: 30,
    lineHeight: 39,
  },
  finalCtaDescription: {
    color: colors.muted,
    fontSize: 15,
    marginTop: 10,
    textAlign: "center",
  },
  finalCtaButton: {
    alignItems: "center",
    backgroundColor: colors.purple,
    borderRadius: 26,
    flexDirection: "row",
    gap: 13,
    justifyContent: "center",
    marginTop: 25,
    minHeight: 51,
    paddingHorizontal: 22,
  },
  finalCtaButtonText: {
    color: colors.paper,
    fontSize: 14,
    fontWeight: "700",
  },
  finalCtaButtonArrow: {
    color: colors.gold,
    fontSize: 19,
  },
  footer: {
    backgroundColor: colors.purple,
    paddingHorizontal: 28,
    paddingTop: 50,
  },
  footerMain: {
    alignSelf: "center",
    flexDirection: "row",
    gap: 45,
    justifyContent: "space-between",
    maxWidth: 1184,
    paddingBottom: 40,
    width: "100%",
  },
  footerMainMobile: {
    flexWrap: "wrap",
    gap: 28,
  },
  footerBrandBlock: {
    flexBasis: 250,
    flexGrow: 1,
  },
  footerDescription: {
    color: "#BDB4C8",
    fontSize: 13,
    lineHeight: 21,
    marginTop: 16,
    maxWidth: 250,
  },
  footerColumn: {
    minWidth: 130,
  },
  footerHeading: {
    color: colors.gold,
    fontSize: 12,
    fontWeight: "700",
    marginBottom: 9,
  },
  footerLink: {
    color: "#E0DAE7",
    fontSize: 12,
  },
  footerBottom: {
    alignItems: "center",
    alignSelf: "center",
    borderTopColor: "rgba(255,255,255,0.15)",
    borderTopWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    maxWidth: 1184,
    minHeight: 58,
    width: "100%",
  },
  footerBottomMobile: {
    alignItems: "flex-start",
    flexDirection: "column",
    justifyContent: "center",
    paddingVertical: 16,
  },
  copyright: {
    color: "#AFA5BB",
    fontSize: 11,
  },
  footerMotto: {
    color: "#AFA5BB",
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.4,
  },
});
