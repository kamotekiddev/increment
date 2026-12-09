import Ionicons from "@expo/vector-icons/Ionicons";
import type { ComponentProps, ReactNode } from "react";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button, Text } from "@/components";
import { fontFamily, fontSize, lineHeight, opacity, radius, routinePage, spacing, useColors } from "@/theme";

/** The status-bar gap and the 44 pt row that holds a screen's back or close button and its text action. */
export function TopBar({ left, right }: { left?: ReactNode; right?: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View
      style={{
        marginTop: insets.top,
        height: routinePage.topBar,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: routinePage.side,
      }}
    >
      <View style={{ minWidth: routinePage.topBar, alignItems: "flex-start" }}>{left}</View>
      <View style={{ minWidth: routinePage.topBar, alignItems: "flex-end" }}>{right}</View>
    </View>
  );
}

/** A 44 pt icon button (back chevron, close X, more dots). */
export function TopIcon({
  icon,
  label,
  onPress,
  disabled,
}: {
  icon: ComponentProps<typeof Ionicons>["name"];
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        width: routinePage.topBar,
        height: routinePage.topBar,
        alignItems: "center",
        justifyContent: "center",
        opacity: disabled ? opacity.disabled : pressed ? opacity.pressed : 1,
      })}
    >
      <Ionicons name={icon} size={24} color={colors.ink} />
    </Pressable>
  );
}

/** A 44 pt text action in the top bar: Edit, Cancel, Done. */
export function TopText({ label, onPress, tone = "accent" }: { label: string; onPress: () => void; tone?: "accent" | "soft" }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={spacing.sm}
      style={({ pressed }) => ({ minWidth: routinePage.topBar, height: routinePage.topBar, justifyContent: "center", opacity: pressed ? opacity.pressed : 1 })}
    >
      <Text tone={tone} style={{ fontFamily: tone === "accent" ? fontFamily.semibold : fontFamily.medium, fontSize: fontSize.body }}>
        {label}
      </Text>
    </Pressable>
  );
}

/** The large screen title, 32 pt bold. */
export function PageTitle({ children, top = spacing.md }: { children: string; top?: number }) {
  return (
    <Text
      accessibilityRole="header"
      style={{
        marginTop: top,
        paddingHorizontal: routinePage.side + 2,
        fontFamily: fontFamily.bold,
        fontSize: routinePage.titleSize,
        lineHeight: routinePage.titleLine,
        letterSpacing: -1,
      }}
    >
      {children}
    </Text>
  );
}

/** A small muted section label ("Exercises") with an optional action or note on the right. */
export function SectionHeader({ title, right, top = 24 }: { title: string; right?: ReactNode; top?: number }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: top, marginBottom: spacing.sm, marginHorizontal: 2, minHeight: 18 }}>
      <Text tone="muted" accessibilityRole="header" style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.small, lineHeight: lineHeight.subtitle }}>
        {title}
      </Text>
      {right}
    </View>
  );
}

/** A small accent text button (Reorder, + Add exercise): at least 44 pt tall. */
export function TextLink({ label, onPress, disabled, size = fontSize.small, accessibilityLabel }: { label: string; onPress: () => void; disabled?: boolean; size?: number; accessibilityLabel?: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({ minHeight: routinePage.topBar, justifyContent: "center", opacity: disabled ? opacity.disabled : pressed ? opacity.pressed : 1 })}
    >
      <Text tone="accent" style={{ fontFamily: fontFamily.semibold, fontSize: size }}>
        {label}
      </Text>
    </Pressable>
  );
}

/** A white card that groups rows, with the design's 12 pt corner. Rows divide themselves with `CardRow`. */
export function Card({ children, style, dim }: { children: ReactNode; style?: object; dim?: boolean }) {
  const colors = useColors();
  return (
    <View
      style={[
        { paddingHorizontal: routinePage.side, borderRadius: radius.panel, backgroundColor: colors.card, opacity: dim ? opacity.locked + 0.05 : 1 },
        style,
      ]}
    >
      {children}
    </View>
  );
}

/** One row of a card: a hairline above it unless it is the first. */
export function CardRow({ first, children, style }: { first?: boolean; children: ReactNode; style?: object }) {
  const colors = useColors();
  return <View style={[{ borderTopWidth: first ? 0 : 1, borderTopColor: colors.hairline }, style]}>{children}</View>;
}

/** The pinned bottom button: 52 pt, 16 pt from the sides, over the page colour so a list scrolls under it. */
export function PinnedAction({ label, onPress, disabled, icon }: { label: string; onPress: () => void; disabled?: boolean; icon?: ComponentProps<typeof Button>["icon"] }) {
  const insets = useSafeAreaInsets();
  const colors = useColors();
  return (
    <View
      pointerEvents="box-none"
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        paddingHorizontal: routinePage.side,
        paddingTop: spacing.xl,
        paddingBottom: Math.max(insets.bottom, routinePage.pinnedBottom),
        backgroundColor: colors.bg,
      }}
    >
      <Button label={label} stretch icon={icon} disabled={disabled} onPress={onPress} />
    </View>
  );
}
