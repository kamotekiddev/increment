import { bottomBarPadding } from "./bottomBarLayout";

describe("bottomBarPadding", () => {
  it("is 12 top, 16 sides and 30 bottom on a phone with no inset", () => {
    expect(bottomBarPadding(0)).toEqual({ paddingTop: 12, paddingHorizontal: 16, paddingBottom: 30 });
  });

  it("keeps 30 under a small inset", () => {
    expect(bottomBarPadding(20).paddingBottom).toBe(30);
  });

  it("clears a tall gesture inset", () => {
    expect(bottomBarPadding(34).paddingBottom).toBe(34);
  });
});
