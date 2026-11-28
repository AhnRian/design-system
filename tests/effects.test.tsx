import { render } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { Bokeh, Snowfall, Twinkle } from "../src";

test.each([
  ["Bokeh", Bokeh, "ds-bokeh__dot"],
  ["Twinkle", Twinkle, "ds-twinkle__star"],
  ["Snowfall", Snowfall, "ds-snow__flake"],
] as const)("%s is decorative and renders `count` items", (_n, Comp, itemClass) => {
  const { container } = render(<Comp count={7} seed={3} />);
  const root = container.firstElementChild!;
  expect(root).toHaveAttribute("aria-hidden", "true");
  expect(root.querySelectorAll(`.${itemClass}`)).toHaveLength(7);
});

test("same seed renders identical markup (SSR-safe hydration)", () => {
  expect(renderToString(<Snowfall seed={9} />)).toBe(renderToString(<Snowfall seed={9} />));
  expect(renderToString(<Snowfall seed={9} />)).not.toBe(renderToString(<Snowfall seed={10} />));
});
