import { exerciseCountLabel, fullDaysLabel, planRowLabel } from "./planRowLabel";

const MON = 1 << 0;
const WED = 1 << 2;
const THU = 1 << 3;
const FRI = 1 << 4;
const SUN = 1 << 6;

describe("plan row label", () => {
  it("spells days out in full, Sunday first, joined with commas and 'and'", () => {
    expect(fullDaysLabel(MON)).toBe("Monday");
    expect(fullDaysLabel(MON | THU)).toBe("Monday and Thursday");
    expect(fullDaysLabel(MON | WED | FRI)).toBe("Monday, Wednesday and Friday");
    expect(fullDaysLabel(SUN | MON | THU)).toBe("Sunday, Monday and Thursday");
    expect(fullDaysLabel(0)).toBe("no days");
  });

  it("counts exercises, singular and plural", () => {
    expect(exerciseCountLabel(0)).toBe("0 exercises");
    expect(exerciseCountLabel(1)).toBe("1 exercise");
    expect(exerciseCountLabel(4)).toBe("4 exercises");
  });

  it("reads a row as name, days and exercise count", () => {
    expect(planRowLabel({ name: "Upper", days: MON | THU, exerciseCount: 4 })).toBe("Upper, Monday and Thursday, 4 exercises");
    expect(planRowLabel({ name: "Legs", days: FRI, exerciseCount: 1 })).toBe("Legs, Friday, 1 exercise");
    expect(planRowLabel({ name: "Push", days: 0, exerciseCount: 5 })).toBe("Push, no days, 5 exercises");
  });
});
