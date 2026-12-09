import Ionicons from "@expo/vector-icons/Ionicons";
import { Children, type ReactNode } from "react";
import { Pressable, StyleSheet, View, type PressableProps } from "react-native";

import { ProTag, Text } from "@/components";
import { proActionLabel } from "@/components/proTag";
import { useIsPro } from "@/pro";
import { fontFamily, fontSize, lineHeight, noteRow, opacity, radius, size, spacing, useColors } from "@/theme";

/** The muted note under a card: 12 on 17, 2 in from the card edge (as on the canvas). */
export const settingsNote = { marginHorizontal: 2, marginTop: spacing.sm, fontSize: fontSize.caption, lineHeight: lineHeight.detail } as const;

/**
 * One Settings section: a muted heading (optional), a white card of rows split by hairlines, and a muted
 * note under the card (optional: a string is drawn as the muted note, any other node as is). Falsy children are skipped, so a row can be switched on and off.
 */
export function SettingsSection({ title, note, children }: { title?: string; note?: ReactNode; children: ReactNode }) {
  const colors = useColors();
  const rows = Children.toArray(children);
  return (
    <View>
      {title ? (
        <Text
          accessibilityRole="header"
          variant="caption"
          tone="muted"
          style={{ fontSize: fontSize.small, fontFamily: fontFamily.semibold, marginHorizontal: 2, marginBottom: spacing.sm }}
        >
          {title}
        </Text>
      ) : null}
      <View style={{ backgroundColor: colors.card, borderRadius: radius.panel, overflow: "hidden" }}>
        {rows.map((row, index) => (
          <View key={index} style={index > 0 ? { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.hairline } : undefined}>
            {row}
          </View>
        ))}
      </View>
      {typeof note === "string" ? (
        <Text variant="caption" tone="muted" style={settingsNote}>
          {note}
        </Text>
      ) : (
        note
      )}
    </View>
  );
}

/**
 * A row of a Settings card (it pads itself, so a pressed row spans the full card width): the label on the left, then whatever sits on the right (a value, a control).
 * With `onPress` the whole row is a button and `chevron` adds the forward arrow.
 */
export function SettingsRow({
  label,
  children,
  onPress,
  chevron,
  accessibilityLabel,
  labelWeight = "regular",
  value,
  detail,
  proTag,
  danger,
  accent,
}: {
  label: string;
  children?: ReactNode;
  onPress?: PressableProps["onPress"];
  chevron?: boolean;
  accessibilityLabel?: string;
  labelWeight?: "regular" | "medium" | "semibold";
  /** A muted value before the chevron ("After every workout"). */
  value?: string;
  /** A muted line under the label ("Unlimited routines, charts and backups"). */
  detail?: string;
  /** A Pro tag before the chevron (a free lifter's locked row). */
  proTag?: boolean;
  /** The red, semibold destructive look (Delete all data). */
  danger?: boolean;
  /** The accent, semibold action look (Back up now). */
  accent?: boolean;
}) {
  const colors = useColors();
  const isPro = useIsPro();
  const content = (
    <>
      <View style={{ flex: 1, paddingVertical: detail ? spacing.sm : 0 }}>
        <Text
          style={{
            fontSize: fontSize.body,
            fontFamily: fontFamily[danger || accent ? "semibold" : labelWeight],
            color: danger ? colors.danger : accent ? colors.accent : colors.ink,
          }}
        >
          {label}
        </Text>
        {detail ? (
          <Text tone="muted" style={{ fontSize: fontSize.caption, lineHeight: lineHeight.small }}>
            {detail}
          </Text>
        ) : null}
      </View>
      {value ? (
        <Text tone="muted" numberOfLines={1} style={{ flexShrink: 1, fontSize: fontSize.label }}>
          {value}
        </Text>
      ) : null}
      {proTag ? <ProTag onFill /> : null}
      {children}
      {chevron ? <Ionicons name="chevron-forward" size={size.check} color={colors.iconFaint} /> : null}
    </>
  );
  const style = { minHeight: size.settingsCardRow, paddingHorizontal: spacing.lg, flexDirection: "row", alignItems: "center", gap: noteRow.rowGap } as const;
  if (!onPress) return <View style={style}>{content}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={proTag ? proActionLabel(accessibilityLabel ?? label, isPro) : (accessibilityLabel ?? label)}
      onPress={onPress}
      style={({ pressed }) => [style, { opacity: pressed ? opacity.pressed : 1 }]}
    >
      {content}
    </Pressable>
  );
}
