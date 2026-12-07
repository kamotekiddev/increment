import { View } from "react-native";

import { Text } from "@/components";
import { fontFamily, fontSize, letterSpacing, lineHeight, useColors } from "@/theme";

import type { RecordRow } from "./progressQueries";
import { RecordsFrame, RecordsRowFrame } from "./RecordsFrame";

/** The empty state's heading and line: no finished workout yet with this exercise. */
export function FirstRecordCard({ exerciseName, bodyweight }: { exerciseName: string; bodyweight: boolean }) {
  const what = bodyweight
    ? "your most reps in a set and most reps in a workout"
    : "your heaviest set, estimated 1-rep max and most volume";
  return (
    <View style={{ gap: 6, marginTop: 6, paddingHorizontal: 2 }}>
      <Text accessibilityRole="header" style={{ fontFamily: fontFamily.bold, fontSize: fontSize.titleLg, lineHeight: 28, letterSpacing: -0.4 }}>
        Your first record is one workout away
      </Text>
      <Text tone="muted" style={{ fontSize: fontSize.label, lineHeight: 21 }}>
        {`Finish a workout with ${exerciseName} and ${what} show up here.`}
      </Text>
    </View>
  );
}

/** The Records list of an exercise with no workout: each row reads "–", no dates, no "See all". */
export function EmptyRecordsCard({ rows }: { rows: RecordRow[] }) {
  const colors = useColors();
  return (
    <RecordsFrame>
      {rows.map((row, i) => (
        <RecordsRowFrame key={row.name} first={i === 0} accessibilityLabel={`${row.label}, none yet`}>
          <Text style={{ flex: 1, fontFamily: fontFamily.semibold, fontSize: fontSize.body, lineHeight: lineHeight.label }}>{row.label}</Text>
          <Text style={{ color: colors.iconFaint, fontFamily: fontFamily.bold, fontSize: fontSize.body, letterSpacing: letterSpacing.value }}>–</Text>
        </RecordsRowFrame>
      ))}
    </RecordsFrame>
  );
}
