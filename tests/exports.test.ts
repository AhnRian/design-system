import * as ds from "../src";

test("public API is exactly this list (changing it needs a changeset)", () => {
  expect(Object.keys(ds).sort()).toEqual([
    "Avatar", "AvatarGroup", "Bokeh", "Button", "Field", "GlassCard", "IconButton", "Input",
    "Modal", "Snowfall", "StatusDot", "Stepper", "Tag", "Twinkle", "getInitials", "useFieldControl",
  ]);
});
