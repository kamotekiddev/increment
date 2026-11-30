import type { ComponentProps } from "react";
import type Ionicons from "@expo/vector-icons/Ionicons";

import { GOAL_LABELS, setGoal, type Goal } from "./questionsDraft";
import { ChoiceCard, ChoiceGroup, QuestionShell } from "./QuestionParts";
import { useQuestions } from "./useQuestions";

type IconName = ComponentProps<typeof Ionicons>["name"];

const GOALS: { value: Goal; icon: IconName; description: string }[] = [
  { value: "build-muscle", icon: "barbell-outline", description: "Moderate weights, 8–12 reps" },
  { value: "get-stronger", icon: "barbell", description: "Heavier weights, 3–6 reps" },
  { value: "stay-fit", icon: "heart-outline", description: "A balanced mix, 2–3 days a week" },
  { value: "lose-fat", icon: "flame-outline", description: "Keep strength while you cut" },
];

/** Goal (`OnbGoal`), question 1 of 5: one goal, Stay fit and healthy preselected. */
export function GoalScreen() {
  const { draft, update } = useQuestions();
  return (
    <QuestionShell step="goal" title="What’s your main goal?" lead="We’ll shape your rep ranges and plan around it.">
      <ChoiceGroup label="Main goal">
        {GOALS.map((g) => (
          <ChoiceCard
            key={g.value}
            icon={g.icon}
            title={GOAL_LABELS[g.value]}
            description={g.description}
            selected={draft.goal === g.value}
            onPress={() => update((d) => setGoal(d, g.value))}
          />
        ))}
      </ChoiceGroup>
    </QuestionShell>
  );
}
