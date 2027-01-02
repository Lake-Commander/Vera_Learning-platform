import { ArrowRight } from "lucide-react-native";
import { router, type Href } from "expo-router";
import type { ReactNode } from "react";
import { Pressable, Text, View } from "react-native";

export function SiteButton({
  children,
  href,
  onPress,
  variant = "primary",
  className = "",
}: {
  children: ReactNode;
  href?: Href;
  onPress?: () => void;
  variant?: "primary" | "secondary" | "quiet";
  className?: string;
}) {
  const styles = {
    primary:
      "border border-indigo-400/40 bg-indigo-500 text-white shadow-[0_0_26px_rgba(99,102,241,0.28)] hover:bg-indigo-400",
    secondary:
      "border border-white/15 bg-white/[0.04] text-white hover:border-cyan-300/50 hover:bg-white/[0.08]",
    quiet: "border border-transparent bg-transparent text-slate-300 hover:bg-white/[0.06] hover:text-white",
  }[variant];
  const textColor = variant === "quiet" ? "text-slate-300" : "text-white";

  return (
    <Pressable
      accessibilityRole="button"
      className={`min-h-11 flex-row items-center justify-center gap-2 rounded-xl px-5 py-3 transition-colors ${styles} ${className}`}
      onPress={onPress ?? (() => href && router.push(href))}
    >
      <View className="flex-row items-center gap-2">
        {typeof children === "string" || typeof children === "number" ? (
          <Text className={`text-sm font-bold ${textColor}`}>{children}</Text>
        ) : (
          children
        )}
      </View>
      {variant === "primary" ? <ArrowRight color="#FFFFFF" size={16} /> : null}
    </Pressable>
  );
}
