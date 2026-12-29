import { Animated, Pressable } from "react-native";
import type { ReactNode } from "react";
import type { AccessibilityRole, StyleProp, ViewStyle } from "react-native";
import { useRef } from "react";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export default function HoverLift({
  children,
  style,
  onPress,
  accessibilityRole,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  accessibilityRole?: AccessibilityRole;
}) {
  const translateY = useRef(new Animated.Value(0)).current;
  const animateTo = (value: number) => {
    Animated.spring(translateY, {
      toValue: value,
      speed: 28,
      bounciness: 3,
      useNativeDriver: true,
    }).start();
  };

  return (
    <AnimatedPressable
      accessibilityRole={accessibilityRole}
      accessible={accessibilityRole !== undefined}
      onHoverIn={() => animateTo(-4)}
      onHoverOut={() => animateTo(0)}
      onPress={onPress}
      style={[style, { transform: [{ translateY }] }]}
    >
      {children}
    </AnimatedPressable>
  );
}
