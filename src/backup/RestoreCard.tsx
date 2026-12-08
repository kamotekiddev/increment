import * as DocumentPicker from "expo-document-picker";
import { File } from "expo-file-system";
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { View } from "react-native";

import { BottomSheet, Button, PromptHeader } from "@/components";
import { db } from "@/db/client";
import { SettingsRow } from "@/settings";
import { spacing } from "@/theme";
import { findInProgressWorkout } from "@/workout/inProgressQueries";
import { openWorkout } from "@/workout/useStartWorkout";

import { parseBackup } from "./backupFile";
import { deleteCachedFile } from "./backupShare";
import { hasWorkoutInProgress } from "./restoreBackup";
import { restoreNotice, type RestoreNotice, type RestoreRefusal } from "./restoreNotice";
import { usePickedBackup } from "./restoreStore";

/**
 * The Restore from a backup flow, shared by Your data and Welcome: open for everyone, no Pro check. `pick` picks a file,
 * checks all of it (`parseBackup`) and opens the preview; cancelling the picker, a workout in progress, a newer version or
 * an invalid file shows its sheet (or nothing) and changes nothing. Render `sheet` once beside the control that calls `pick`.
 */
export function useRestorePicker() {
  const [notice, setNotice] = useState<RestoreNotice | null>(null);
  const refuse = (why: RestoreRefusal) => setNotice(restoreNotice(why));
  const [busy, setBusy] = useState(false);
  // The delayed re-pick of "Choose another file": one at a time, and dropped if the screen goes away first.
  const retry = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (retry.current) clearTimeout(retry.current); }, []);

  async function pick() {
    if (busy) return;
    if (hasWorkoutInProgress(db)) {
      refuse("workout_in_progress");
      return;
    }
    setBusy(true);
    try {
      // The `.increment` extension has no MIME type, so any file is offered and the contents decide.
      const result = await DocumentPicker.getDocumentAsync({ type: "*/*", copyToCacheDirectory: true });
      if (result.canceled) return;
      const asset = result.assets[0];
      let text: string;
      try {
        text = await new File(asset.uri).text();
      } catch {
        deleteCachedFile(asset.uri);
        refuse("unreadable");
        return;
      }
      deleteCachedFile(asset.uri);
      const parsed = parseBackup(text);
      if (!parsed.ok) {
        refuse(parsed.reason);
        return;
      }
      usePickedBackup.getState().set({ name: asset.name.replace(/\.increment$/, ""), bytes: asset.size ?? null, data: parsed.data });
      router.push("/restore-preview");
    } catch {
      refuse("unopenable");
    } finally {
      setBusy(false);
    }
  }

  function onPrimary(action: RestoreNotice["primary"]["action"]) {
    setNotice(null);
    const inProgress = action === "workout" ? findInProgressWorkout() : null;
    // The workout ended while the sheet was open: nothing to go back to, so carry on with the restore.
    const again = action === "pick" || (action === "workout" && !inProgress);
    if (inProgress) openWorkout(inProgress.id);
    // The picker cannot open over a sheet that is still closing.
    if (again && !retry.current) {
      retry.current = setTimeout(() => {
        retry.current = null;
        void pick();
      }, 400);
    }
  }

  const sheet = (
    <BottomSheet visible={notice !== null} onDismiss={() => setNotice(null)}>
      {notice && (
        <>
          <PromptHeader title={notice.title} body={notice.body} emphasis={notice.emphasis} />
          <View style={{ gap: spacing.snug }}>
            <Button label={notice.primary.label} stretch lead onPress={() => onPrimary(notice.primary.action)} />
            {notice.secondary ? <Button label={notice.secondary} variant="text" stretch onPress={() => setNotice(null)} /> : null}
          </View>
        </>
      )}
    </BottomSheet>
  );
  return { pick, sheet };
}

/** The Restore from a backup row on Your data (one row of its "Restore and export" card). */
export function RestoreRow() {
  const { pick, sheet } = useRestorePicker();
  return (
    <>
      <SettingsRow label="Restore from a backup" chevron onPress={pick} />
      {sheet}
    </>
  );
}
