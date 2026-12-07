import { Pressable, View } from "react-native";

import { Text } from "@/components";
import { fontFamily, fontSize, lineHeight, opacity, progressPage, radius, routinePage, spacing, useColors } from "@/theme";

/** The "Records" section: a muted title (with an optional link on the right) over one white list card, shared by the filled and the empty state. */
export function RecordsFrame({
  link,
  children,
}: {
  /** The right-hand link ("See all", "See all · Pro"); none in the empty state. */
  link?: { label: string; accessibilityLabel: string; onPress: () => void };
  children: React.ReactNode;
}) {
  const colors = useColors();
  return (
    <View>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 22, marginBottom: spacing.sm, marginHorizontal: 2 }}>
        <Text tone="muted" accessibilityRole="header" style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.small, lineHeight: lineHeight.subtitle }}>
          Records
        </Text>
        {link ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={link.accessibilityLabel}
            onPress={link.onPress}
            hitSlop={{ top: 13, bottom: 13, left: spacing.sm, right: spacing.sm }}
            style={({ pressed }) => ({ justifyContent: "center", opacity: pressed ? opacity.pressed : 1 })}
          >
            <Text tone="accent" style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.small }}>
              {link.label}
            </Text>
          </Pressable>
        ) : null}
      </View>
      <View style={{ paddingHorizontal: routinePage.side, borderRadius: radius.panel, backgroundColor: colors.card }}>{children}</View>
    </View>
  );
}

/** One row of the Records list: a divider above every row but the first, one accessible element. */
export function RecordsRowFrame({
  first,
  accessibilityLabel,
  children,
}: {
  first: boolean;
  accessibilityLabel: string;
  children: React.ReactNode;
}) {
  const colors = useColors();
  return (
    <View
      accessible
      accessibilityLabel={accessibilityLabel}
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.md,
        minHeight: progressPage.recordRow,
        borderTopWidth: first ? 0 : 1,
        borderTopColor: colors.line,
      }}
    >
      {children}
    </View>
  );
}
