import { router } from "expo-router";

import { proTagVisible } from "@/components/proTag";
import { useIsPro } from "@/pro";

import { SettingsRow, SettingsSection } from "./SettingsSection";

/** The Data section of Settings: "Back up and move phones" opens the Your data screen. Opens for everyone: a free lifter sees the Pro tag (creating a backup is Pro), Restore and Delete all data stay free. */
export function YourDataRow() {
  const isPro = useIsPro();
  return (
    <SettingsSection title="Data">
      <SettingsRow label="Back up and move phones" chevron proTag={proTagVisible(isPro)} onPress={() => router.push("/your-data")} />
    </SettingsSection>
  );
}
