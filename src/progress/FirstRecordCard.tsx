import { View } from "react-native";

import { Text } from "@/components";
import { fontFamily, fontSize, lineHeight } from "@/theme";

import type { RecordRow } from "@/records/recordRowText";
import { RecordListRow } from "@/records/RecordListRow";

import { RecordsFrame } from "./RecordsFrame";

/** The empty state's heading and line: no finished workout yet with this exercise. */
export function FirstRecordCard({ exerciseName, bodyweight }: { exerciseName: string; bodyweight: boolean }) {
  const what = bodyweight
    ? "your most reps in a set and most reps in a workout"
    : "your heaviest set, estimated 1-rep max and most volume";
  return (
    <View style={{ gap: 6, marginTop: 6, paddingHorizontal: 2 }}>
      <Text accessibilityRole="header" style={{ fontFamily: fontFamily.bold, fontSize: fontSize.titleLg, lineHeight: lineHeight.heading, letterSpacing: -0.4 }}>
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
  return (
    <RecordsFrame>
      {rows.map((row, i) => (
        <RecordListRow key={row.name} row={row} first={i === 0} />
      ))}
    </RecordsFrame>
  );
}
