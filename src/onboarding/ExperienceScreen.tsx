import type { ComponentProps } from "react";
import type Ionicons from "@expo/vector-icons/Ionicons";

import { EXPERIENCE_LABELS, setExperience, type Experience } from "./questionsDraft";
import { ChoiceCard, ChoiceGroup, InfoNote, QuestionShell } from "./QuestionParts";
import { useQuestions } from "./useQuestions";

type IconName = ComponentProps<typeof Ionicons>["name"];

const LEVELS: { value: Experience; icon: IconName; description: string }[] = [
  { value: "just-starting", icon: "cellular-outline", description: "Less than 6 months" },
  { value: "some-experience", icon: "cellular", description: "6 months to 2 years" },
  { value: "experienced", icon: "stats-chart", description: "More than 2 years" },
];

/** Experience (`OnbExperience`), question 2 of 5: one level, Just starting preselected, plus the weight-gain note. */
export function ExperienceScreen() {
  const { draft, update } = useQuestions();
  return (
    <QuestionShell step="experience" title="How long have you been lifting?" lead="This sets your starting weights and how fast they go up.">
      <ChoiceGroup label="Experience">
        {LEVELS.map((l) => (
          <ChoiceCard
            key={l.value}
            icon={l.icon}
            title={EXPERIENCE_LABELS[l.value]}
            description={l.description}
            selected={draft.experience === l.value}
            onPress={() => update((d) => setExperience(d, l.value))}
          />
        ))}
      </ChoiceGroup>
      <InfoNote>New lifters can add weight almost every session. We’ll slow it down as you get stronger.</InfoNote>
    </QuestionShell>
  );
}
