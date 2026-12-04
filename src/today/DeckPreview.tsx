import { View } from "react-native";

import { Text } from "@/components";
import { fontFamily, fontSize, spacing } from "@/theme";

import { ExercisePreviewCard } from "./ExercisePreviewCard";
import type { NextPreview } from "./nextPreview";
import type { TodayCard } from "./todayState";
import { previewTitle } from "./todayText";

/** Under the carousel: "In this workout", then the top Routine's first exercises. Nothing shows until the preview is read. Read-only. The Routine's name is on the card above. */
export function DeckPreview({ card, preview }: { card: TodayCard; preview: NextPreview | undefined }) {
  if (preview === undefined) return null;
  return (
    <View style={{ gap: spacing.sm }}>
      <Text
        tone="muted"
        accessibilityRole="header"
        accessibilityLabel={previewTitle(card.name)}
        style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.small, paddingHorizontal: 2 }}
      >
        In this workout
      </Text>
      <ExercisePreviewCard preview={preview} />
    </View>
  );
}
