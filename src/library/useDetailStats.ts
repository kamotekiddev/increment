import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

import { exerciseHistory } from "@/records/recordsQueries";
import { useUnit } from "@/settings";

import { detailStats, type DetailStat } from "./exerciseStats";

/** Local calendar date as YYYY-MM-DD. */
function today(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** The stats row of Exercise detail, reloaded when the screen gains focus. Empty with no history. */
export function useDetailStats(exerciseId: number): DetailStat[] {
  const { unit } = useUnit();
  const [stats, setStats] = useState<DetailStat[]>([]);
  useFocusEffect(
    useCallback(() => {
      const { records, lastDate } = exerciseHistory(exerciseId, unit);
      setStats(detailStats(records, lastDate, today(), unit));
    }, [exerciseId, unit]),
  );
  return stats;
}
