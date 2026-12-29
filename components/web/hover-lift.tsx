import { Animated, Pressable } from "react-native";
import type { ReactNode } from "react";
import type {
  AccessibilityRole,
  AccessibilityState,
  GestureResponderEvent,
  StyleProp,
  ViewStyle,
} from "react-native";
import { useRef, useState } from "react";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export default function HoverLift({
  children,
  style,
  hoverStyle,
  onPress,
  onHoverIn,
  onHoverOut,
  accessibilityLabel,
  accessibilityState,
  accessibilityRole,
  disabled,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  hoverStyle?: StyleProp<ViewStyle>;
  onPress?: (event: GestureResponderEvent) => void;
  onHoverIn?: () => void;
  onHoverOut?: () => void;
  accessibilityLabel?: string;
  accessibilityState?: AccessibilityState;
  accessibilityRole?: AccessibilityRole;
  disabled?: boolean;
}) {
  const translateY = useRef(new Animated.Value(0)).current;
  const [hovered, setHovered] = useState(false);
  const animateTo = (value: number) => {
    Animated.spring(translateY, {
      toValue: value,
      speed: 28,
      bounciness: 3,
      useNativeDriver: true,
    }).start();
  };
  const handleHoverIn = () => {
    setHovered(true);
    animateTo(-4);
    onHoverIn?.();
  };
  const handleHoverOut = () => {
    setHovered(false);
    animateTo(0);
    onHoverOut?.();
  };

  return (
    <AnimatedPressable
      accessibilityRole={accessibilityRole}
      accessibilityLabel={accessibilityLabel}
      accessibilityState={accessibilityState}
      accessible={accessibilityRole !== undefined}
      disabled={disabled}
      onHoverIn={handleHoverIn}
      onHoverOut={handleHoverOut}
      onPress={onPress}
      style={[
        style,
        hovered && { opacity: 0.9 },
        hovered && hoverStyle,
        { transform: [{ translateY }] },
      ]}
    >
      {children}
    </AnimatedPressable>
  );
}
