import { create } from "zustand";

import type { RoutineDraft } from "./routineDraft";

interface DraftStore {
  /** The routine being created or edited, shared by New/Edit, the picker, the setup sheet and Reorder. Null when none is open. */
  draft: RoutineDraft | null;
  begin: (draft: RoutineDraft) => void;
  change: (fn: (draft: RoutineDraft) => RoutineDraft) => void;
  clear: () => void;
}

export const useRoutineDraft = create<DraftStore>((set) => ({
  draft: null,
  begin: (draft) => set({ draft }),
  change: (fn) => set((s) => (s.draft ? { draft: fn(s.draft) } : s)),
  clear: () => set({ draft: null }),
}));
