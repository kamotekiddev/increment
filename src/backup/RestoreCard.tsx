import * as DocumentPicker from "expo-document-picker";
import { File } from "expo-file-system";
import { router } from "expo-router";
import { useState } from "react";

import { BottomSheet, Button, PromptHeader } from "@/components";
import { db } from "@/db/client";
import { SettingsRow } from "@/settings";

import { parseBackup } from "./backupFile";
import { deleteCachedFile } from "./backupShare";
import { hasWorkoutInProgress } from "./restoreBackup";
import { usePickedBackup } from "./restoreStore";

interface Notice {
  title: string;
  message: string;
  icon: "time-outline" | "warning-outline" | "document-outline";
}

const BLOCKED: Notice = { title: "Workout in progress", message: "Finish or discard your workout first.", icon: "time-outline" };

/**
 * The Restore from a backup flow, shared by Your data and Welcome: open for everyone, no Pro check. `pick` picks a file,
 * checks all of it (`parseBackup`) and opens the preview; cancelling the picker, a workout in progress, a newer version or
 * an invalid file shows its sheet (or nothing) and changes nothing. Render `sheet` once beside the control that calls `pick`.
 */
export function useRestorePicker() {
  const [notice, setNotice] = useState<Notice | null>(null);
  const [busy, setBusy] = useState(false);

  async function pick() {
    if (busy) return;
    if (hasWorkoutInProgress(db)) {
      setNotice(BLOCKED);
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
        setNotice({ title: "Can’t restore this file", message: "This file couldn’t be read.", icon: "document-outline" });
        return;
      }
      deleteCachedFile(asset.uri);
      const parsed = parseBackup(text);
      if (!parsed.ok) {
        setNotice({
          title: parsed.reason === "newer_version" ? "Can’t restore this backup" : "Can’t restore this file",
          message: parsed.message,
          icon: parsed.reason === "newer_version" ? "warning-outline" : "document-outline",
        });
        return;
      }
      usePickedBackup.getState().set({ name: asset.name.replace(/\.increment$/, ""), bytes: asset.size ?? null, data: parsed.data });
      router.push("/restore-preview");
    } catch {
      setNotice({ title: "Can’t restore this file", message: "This file couldn’t be opened.", icon: "document-outline" });
    } finally {
      setBusy(false);
    }
  }

  const sheet = (
    <>
      <BottomSheet visible={notice !== null} onDismiss={() => setNotice(null)}>
        {notice && (
          <>
            <PromptHeader title={notice.title} body={notice.message} />
            <Button label="OK" large onPress={() => setNotice(null)} />
          </>
        )}
      </BottomSheet>
    </>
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
