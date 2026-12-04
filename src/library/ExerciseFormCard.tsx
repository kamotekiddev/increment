import { View } from "react-native";

import { Input, Pill, Text } from "@/components";
import { Card, CardRow } from "@/routines/RoutineChrome";
import { fontFamily, fontSize, libraryPage, lineHeight, spacing } from "@/theme";

import { ChoiceChips } from "./ChoiceChips";
import { EQUIPMENT_CHOICES } from "./customExerciseEquipment";
import type { ExerciseDraft } from "./customExerciseDraft";
import { MUSCLE_GROUPS, type MuscleGroup } from "./muscleGroups";

const MUSCLE_CHOICES = MUSCLE_GROUPS.map((group) => ({ label: group, value: group }));

export interface ExerciseFormCardProps {
  draft: ExerciseDraft;
  onChange: (draft: ExerciseDraft) => void;
  nameError: string | null;
  autoFocus?: boolean;
  /** Equipment chips that can't be picked (Edit, once the exercise is used). */
  lockedEquipment?: readonly string[];
  equipmentNote?: string;
}

/** The Name, Main muscle and Equipment of New and Edit exercise in one white card. */
export function ExerciseFormCard({ draft, onChange, nameError, autoFocus, lockedEquipment, equipmentNote }: ExerciseFormCardProps) {
  return (
    <View>
      <Card>
        <CardRow first style={{ paddingVertical: 14, gap: 4 }}>
          <Text tone="muted" style={{ fontFamily: fontFamily.medium, fontSize: fontSize.small, lineHeight: lineHeight.subtitle }}>
            Name
          </Text>
          <Input
            value={draft.name}
            onChangeText={(name) => onChange({ ...draft, name })}
            placeholder="e.g. Landmine press"
            accessibilityLabel="Exercise name"
            autoFocus={autoFocus}
            returnKeyType="done"
            style={{ minHeight: 30, padding: 0, paddingHorizontal: 0, paddingVertical: 0, backgroundColor: "transparent", borderWidth: 0, fontFamily: fontFamily.semibold, fontSize: fontSize.input }}
          />
        </CardRow>
        <CardRow style={{ paddingVertical: 14 }}>
          <ChoiceChips label="Main muscle" options={MUSCLE_CHOICES} value={draft.group} onChange={(group: MuscleGroup) => onChange({ ...draft, group })} />
        </CardRow>
        <CardRow style={{ paddingVertical: 14 }}>
          <ChoiceChips
            label="Equipment"
            options={EQUIPMENT_CHOICES}
            value={draft.equipment as (typeof EQUIPMENT_CHOICES)[number]["value"] | null}
            onChange={(equipment) => onChange({ ...draft, equipment })}
            disabledValues={lockedEquipment as readonly (typeof EQUIPMENT_CHOICES)[number]["value"][] | undefined}
            note={equipmentNote}
          />
        </CardRow>
      </Card>
      {nameError ? (
        <Text variant="caption" tone="danger" accessibilityRole="alert" accessibilityLiveRegion="polite" style={{ marginTop: spacing.sm, paddingHorizontal: spacing.xs }}>
          {nameError}
        </Text>
      ) : null}
    </View>
  );
}

/** The 30 pt screen title of New and Edit exercise with its tag (Pro, Custom) beside it. */
export function FormTitle({ title, tag, tone }: { title: string; tag: string; tone: "progress" | "plain" }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm, marginTop: spacing.md, paddingHorizontal: 2 }}>
      <Text accessibilityRole="header" style={{ fontFamily: fontFamily.bold, fontSize: libraryPage.titleSize, lineHeight: libraryPage.titleLine, letterSpacing: -0.9 }}>
        {title}
      </Text>
      <Pill label={tag} tone={tone} />
    </View>
  );
}
