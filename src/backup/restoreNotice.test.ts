import { restoreNotice } from "./restoreNotice";

describe("restoreNotice", () => {
  it("sends a lifter with a workout in progress to that workout", () => {
    expect(restoreNotice("workout_in_progress")).toEqual({
      title: "Finish your workout first",
      body: "A workout is in progress. Finish or discard it, then restore the backup.",
      primary: { label: "Go to workout", action: "workout" },
      secondary: "Not now",
    });
  });

  it("offers another file for a file that is not a backup, with the extension in bold", () => {
    expect(restoreNotice("not_backup")).toEqual({
      title: "Can’t restore this file",
      body: "This file isn’t an Increment backup. Backups end in .increment.",
      emphasis: ".increment",
      primary: { label: "Choose another file", action: "pick" },
      secondary: "Cancel",
    });
  });

  it("asks for an update when the backup is from a newer Increment, with no button that needs a store link", () => {
    const notice = restoreNotice("newer_version");
    expect(notice.title).toBe("Update Increment first");
    expect(notice.body).toBe("This backup was made with a newer version of Increment. Update the app, then restore it.");
    expect(notice.primary).toEqual({ label: "OK", action: "dismiss" });
    expect(notice.secondary).toBeUndefined();
  });

  it("keeps the plain reason for a cut-off file and offers another file", () => {
    const notice = restoreNotice("cut_off");
    expect(notice.title).toBe("Can’t restore this file");
    expect(notice.body).toBe("This backup file is cut off, so it can't be restored. Try copying it again.");
    expect(notice.primary).toEqual({ label: "Choose another file", action: "pick" });
    expect(notice.secondary).toBe("Cancel");
  });

  it("explains a file that could not be read", () => {
    expect(restoreNotice("unreadable").body).toBe("This file couldn’t be read.");
  });
});
