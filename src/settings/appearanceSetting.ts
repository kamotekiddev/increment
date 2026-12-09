import { eq } from "drizzle-orm";

import type { SelectInsertDb } from "@/db/client";
import { settings } from "@/db/schema";
import { parseAppearance, type Appearance } from "@/theme/appearance";

/**
 * The key in the `settings` key/value table (no migration). It is device-local: it never travels in the backup file,
 * and Delete all data leaves it (a theme is not training data).
 */
export const APPEARANCE_KEY = "appearance";

/** The saved Appearance; System when nothing is saved or the value is unreadable. */
export function readAppearance(q: SelectInsertDb): Appearance {
  return parseAppearance(q.select().from(settings).where(eq(settings.key, APPEARANCE_KEY)).get()?.value);
}

export function writeAppearance(q: SelectInsertDb, appearance: Appearance): void {
  q.insert(settings)
    .values({ key: APPEARANCE_KEY, value: appearance })
    .onConflictDoUpdate({ target: settings.key, set: { value: appearance } })
    .run();
}
