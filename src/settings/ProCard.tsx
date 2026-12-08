import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import { View } from "react-native";

import { Text } from "@/components";
import { useIsPro } from "@/pro";
import { fontFamily, fontSize, size, spacing, useColors } from "@/theme";

import { proCardState } from "./proSettings";
import { SettingsRow, SettingsSection } from "./SettingsSection";

/**
 * The Increment Pro row at the top of Settings. A free lifter sees "Unlock ›", which opens the Paywall;
 * a Pro lifter sees "Unlocked ✓", which can't be tapped. It reads the one Pro gate, so the dev source
 * moves it too.
 */
export function ProCard() {
  const colors = useColors();
  const isPro = useIsPro();
  const state = proCardState(isPro);

  const trailing = (
    <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.snug }}>
      <Text style={{ fontSize: fontSize.label, fontFamily: fontFamily.semibold, color: colors.accent }}>{state.label}</Text>
      {state.trailing === "chevron" ? (
        <Ionicons name="chevron-forward" size={size.check} color={colors.iconFaint} />
      ) : (
        <Ionicons name="checkmark" size={size.check} color={colors.accent} />
      )}
    </View>
  );

  return (
    <SettingsSection>
      {state.tappable ? (
        <SettingsRow
          label="Increment Pro"
          labelWeight="semibold"
          detail={state.detail ?? undefined}
          accessibilityLabel={`Increment Pro, ${state.label}. ${state.detail}`}
          onPress={() => router.push("/paywall")}
        >
          {trailing}
        </SettingsRow>
      ) : (
        <View accessible accessibilityLabel={`Increment Pro, ${state.label}`}>
          <SettingsRow label="Increment Pro" labelWeight="semibold">
            {trailing}
          </SettingsRow>
        </View>
      )}
    </SettingsSection>
  );
}
