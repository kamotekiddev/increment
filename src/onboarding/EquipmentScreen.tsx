import type { ComponentProps } from "react";
import type Ionicons from "@expo/vector-icons/Ionicons";

import { EQUIPMENT_LABELS, toggleEquipment, type Equipment } from "./questionsDraft";
import { ChoiceCard, ChoiceGroup, QuestionShell } from "./QuestionParts";
import { useQuestions } from "./useQuestions";

type IconName = ComponentProps<typeof Ionicons>["name"];

const OPTIONS: { value: Equipment; icon: IconName; description: string }[] = [
  { value: "full-gym", icon: "business-outline", description: "Barbells, machines and cables" },
  { value: "home-barbell", icon: "barbell-outline", description: "Rack, bench and plates" },
  { value: "dumbbells", icon: "fitness-outline", description: "At home or on the road" },
  { value: "bodyweight", icon: "body-outline", description: "No equipment needed" },
];

/** Equipment (`OnbEquipment`), question 4 of 5: any options, Full gym ticked at first. May end empty (counts as Full gym). */
export function EquipmentScreen() {
  const { draft, update } = useQuestions();
  return (
    <QuestionShell step="equipment" title="Where do you train?" lead="Choose all that apply. We’ll only suggest exercises you can do.">
      <ChoiceGroup label="Equipment" multiple>
        {OPTIONS.map((o) => (
          <ChoiceCard
            key={o.value}
            multiple
            icon={o.icon}
            title={EQUIPMENT_LABELS[o.value]}
            description={o.description}
            selected={draft.equipment.includes(o.value)}
            onPress={() => update((d) => toggleEquipment(d, o.value))}
          />
        ))}
      </ChoiceGroup>
    </QuestionShell>
  );
}
