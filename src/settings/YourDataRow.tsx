import { router } from "expo-router";

import { SettingsRow, SettingsSection } from "./SettingsSection";

/** The Data section of Settings: "Back up and move phones" opens the Your data screen. Open for everyone: Restore and Delete all data are free, and the Pro tags live on the rows inside. */
export function YourDataRow() {
  return (
    <SettingsSection title="Data">
      <SettingsRow label="Back up and move phones" chevron onPress={() => router.push("/your-data")} />
    </SettingsSection>
  );
}
