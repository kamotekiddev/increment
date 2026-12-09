import { refreshReminders, setReminderRunner } from "./refreshReminders";

describe("refreshReminders", () => {
  afterEach(() => setReminderRunner(() => Promise.resolve()));

  it("does nothing until a runner is registered", async () => {
    await expect(refreshReminders()).resolves.toBeUndefined();
  });

  it("runs the registered work, one call after another", async () => {
    const order: string[] = [];
    let n = 0;
    setReminderRunner(async () => {
      const id = ++n;
      order.push(`start ${id}`);
      await Promise.resolve();
      order.push(`end ${id}`);
    });
    await Promise.all([refreshReminders(), refreshReminders()]);
    expect(order).toEqual(["start 1", "end 1", "start 2", "end 2"]);
  });
});
