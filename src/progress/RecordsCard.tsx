import { proActionLabel } from "@/components/proTag";
import type { RecordRow } from "@/records/recordRowText";
import { RecordListRow } from "@/records/RecordListRow";

import { RecordsFrame } from "./RecordsFrame";

/** The Records list: one shared record row per Record; "See all" on top (Pro tagged when free). */
export function RecordsCard({ rows, isPro, onSeeAll }: { rows: RecordRow[]; isPro: boolean; onSeeAll: () => void }) {
  return (
    <RecordsFrame link={{ label: "See all", accessibilityLabel: proActionLabel("See all personal records", isPro), onPress: onSeeAll }}>
      {rows.map((row, i) => (
        <RecordListRow key={row.name} row={row} first={i === 0} />
      ))}
    </RecordsFrame>
  );
}
