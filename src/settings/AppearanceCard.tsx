import { View } from "react-native";

import { spacing } from "@/theme";

import { SettingsSection } from "./SettingsSection";
import { Segmented } from "./Segmented";
import { APPEARANCE_OPTIONS, appearanceNote } from "./appearanceText";
import { useAppearance } from "./useAppearance";

/**
 * The Appearance section of Settings: a wide System / Light / Dark control and a note under the card that explains the
 * selected option. A tap applies at once (no confirmation) and is remembered on this phone.
 */
export function AppearanceCard() {
  const { appearance, setAppearance } = useAppearance();
  return (
    <SettingsSection title="Appearance" note={appearanceNote(appearance)}>
      <View style={{ paddingHorizontal: spacing.lg, paddingVertical: spacing.sm - 2 }}>
        <Segmented
          options={APPEARANCE_OPTIONS}
          value={appearance}
          onChange={setAppearance}
          size="wide"
          track="sunk"
          square
          accessibilityLabel="Appearance"
        />
      </View>
    </SettingsSection>
  );
}
