import { cx } from "../src/internal/cx";

test("cx joins truthy class names with a space", () => {
  expect(cx("a", false, null, undefined, "b", "")).toBe("a b");
});
