import { useState } from "react";

import { Button, PromptSheet } from "@/components";
import type { Unit } from "@/units";
import { useInProgressOnFocus } from "@/workout/inProgressQueries";

import { SettingsRow, SettingsSection } from "./SettingsSection";
import { UnitSegmented } from "./UnitSegmented";
import { useUnit } from "./useUnit";
import { unitSwitchText } from "./unitSwitchText";

/**
 * The Units section of Settings: a "Weights" row with a kg / lb control and a note under the card. Tapping the other unit opens a confirmation sheet; the unit is saved only when the lifter confirms. The step a
 * weight goes up by is set per routine exercise, not here.
 */
export function UnitCard() {
  const { unit, setUnit } = useUnit();
  const inProgress = useInProgressOnFocus();
  const [pending, setPending] = useState<Unit | null>(null);
  // Keep the last text while the sheet slides out, so it doesn't go blank.
  const [shown, setShown] = useState<Unit>(unit === "kg" ? "lb" : "kg");
  const text = unitSwitchText(unit, shown, inProgress !== null);
  const ask = (next: Unit) => {
    if (next === unit) return;
    setShown(next);
    setPending(next);
  };
  const close = () => setPending(null);
  return (
    <>
      <SettingsSection title="Units" note="History, records and charts show in this unit. Sets you logged stay exactly as you typed them.">
        <SettingsRow label="Weights">
          <UnitSegmented unit={unit} onChange={ask} size="compact" track="sunk" square />
        </SettingsRow>
      </SettingsSection>
      <PromptSheet visible={pending !== null} onDismiss={close} title={text.title} body={text.body} emphasis={text.emphasis}>
        <Button
          label={text.confirm}
          large
          onPress={() => {
            setUnit(shown);
            close();
          }}
        />
        <Button label={text.cancel} variant="text" stretch onPress={close} />
      </PromptSheet>
    </>
  );
}
