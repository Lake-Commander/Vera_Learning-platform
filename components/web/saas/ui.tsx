import { LinearGradient } from "expo-linear-gradient";
import { GraduationCap } from "lucide-react-native";
import type { ReactNode } from "react";
import { Image, ScrollView, Text, View } from "react-native";
import { useState } from "react";
import { SiteFooter } from "./footer";
import { SiteHeader } from "./header";
import { SiteButton } from "./controls";

export { SiteButton } from "./controls";

export function PageShell({ children }: { children: ReactNode }) {
  return (
    <View className="flex-1 bg-[#090D16]">
      <SiteHeader />
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-1">{children}</View>
        <SiteFooter />
      </ScrollView>
    </View>
  );
}

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <View className={`mx-auto w-full max-w-[1180px] px-5 md:px-8 ${className}`}>{children}</View>;
}

export function SectionHeading({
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
  return (
    <View className={`mb-8 max-w-3xl ${centered ? "mx-auto items-center text-center" : ""}`}>
      <Text className="text-xs font-bold uppercase tracking-[2px] text-cyan-300">{eyebrow}</Text>
      <Text className={`mt-3 text-3xl font-extrabold leading-tight text-white md:text-5xl ${centered ? "text-center" : ""}`}>
        {title}
      </Text>
      <Text className={`mt-4 max-w-2xl text-base leading-7 text-slate-400 md:text-lg ${centered ? "text-center" : ""}`}>
        {detail}
      </Text>
    </View>
  );
}

export function SafeImage({
  source,
  label,
  className = "",
}: {
  source: string;
  label: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  return (
    <View className={`relative overflow-hidden bg-slate-800 ${className}`}>
      {failed ? (
        <LinearGradient
          colors={["#312E81", "#0E7490"]}
          style={{
            alignItems: "center",
            bottom: 0,
            justifyContent: "center",
            left: 0,
            position: "absolute",
            right: 0,
            top: 0,
          }}
        >
          <GraduationCap color="#C7D2FE" size={42} />
        </LinearGradient>
      ) : (
        <Image
          accessibilityLabel={label}
          className="absolute inset-0 h-full w-full"
          onError={() => setFailed(true)}
          resizeMode="cover"
          source={{ uri: source }}
        />
      )}
      <LinearGradient
        colors={["rgba(9,13,22,0)", "rgba(9,13,22,0.82)"]}
        style={{ bottom: 0, height: "55%", left: 0, position: "absolute", right: 0 }}
      />
    </View>
  );
}

export function GlassCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <View className={`rounded-2xl border border-white/10 bg-white/[0.045] ${className}`}>
      {children}
    </View>
  );
}

export function PageIntro({
  eyebrow,
  title,
  detail,
  image,
}: {
  eyebrow: string;
  title: string;
  detail: string;
  image: string;
}) {
  return (
    <Container className="animate-fade-up py-16 md:py-24">
      <View className="flex-col gap-10 md:flex-row md:items-center">
        <View className="flex-1">
          <Text className="text-xs font-bold uppercase tracking-[2px] text-cyan-300">{eyebrow}</Text>
          <Text className="mt-4 text-4xl font-extrabold leading-tight text-white md:text-6xl">{title}</Text>
          <Text className="mt-5 max-w-xl text-base leading-7 text-slate-400 md:text-lg">{detail}</Text>
          <View className="mt-7 flex-row flex-wrap gap-3">
            <SiteButton href="/signup">Start free</SiteButton>
            <SiteButton href="/pricing" variant="secondary">Explore pricing</SiteButton>
          </View>
        </View>
        <SafeImage
          className="h-72 w-full rounded-3xl border border-white/10 md:h-[420px] md:flex-1"
          label="Learners and professionals building new skills"
          source={image}
        />
      </View>
    </Container>
  );
}
