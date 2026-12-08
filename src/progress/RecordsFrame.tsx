import { Pressable, View } from "react-native";

import { ProTag, Text } from "@/components";
import { fontFamily, fontSize, lineHeight, opacity, radius, routinePage, spacing, useColors } from "@/theme";

/** The "Personal records" section: a muted title (with an optional link on the right) over one white list card, shared by the filled and the empty state. */
export function RecordsFrame({
  link,
  children,
}: {
  /** The right-hand "See all" link (with a Pro tag for a free lifter); none in the empty state. */
  link?: { label: string; accessibilityLabel: string; onPress: () => void };
  children: React.ReactNode;
}) {
  const colors = useColors();
  return (
    <View>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 22, marginBottom: spacing.sm, marginHorizontal: 2 }}>
        <Text tone="muted" accessibilityRole="header" style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.small, lineHeight: lineHeight.subtitle }}>
          Personal records
        </Text>
        {link ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={link.accessibilityLabel}
            onPress={link.onPress}
            hitSlop={{ top: 13, bottom: 13, left: spacing.sm, right: spacing.sm }}
            style={({ pressed }) => ({ flexDirection: "row", alignItems: "center", gap: spacing.snug, opacity: pressed ? opacity.pressed : 1 })}
          >
            <Text tone="accent" style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.small }}>
              {link.label}
            </Text>
            <ProTag />
          </Pressable>
        ) : null}
      </View>
      <View style={{ paddingHorizontal: routinePage.side, borderRadius: radius.panel, backgroundColor: colors.card }}>{children}</View>
    </View>
  );
}
