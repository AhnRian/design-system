import { createRef } from "react";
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

test("effect items use --ds-fx- prefixed custom properties", () => {
  const { container } = render(<Bokeh count={2} seed={5} />);
  const style = container.querySelector<HTMLElement>(".ds-bokeh__dot")!.getAttribute("style")!;
  expect(style).toContain("--ds-fx-x");
  expect(style).not.toMatch(/(^|[;\s])--x:/);
});

test.each([
  ["Bokeh", Bokeh],
  ["Twinkle", Twinkle],
  ["Snowfall", Snowfall],
] as const)("%s passes HTML attributes and ref to the root, keeping aria-hidden", (_n, Comp) => {
  const ref = createRef<HTMLDivElement>();
  const { container } = render(<Comp ref={ref} count={1} id="fx" data-testid="fx" aria-hidden={false} />);
  const root = container.firstElementChild!;
  expect(ref.current).toBe(root);
  expect(root).toHaveAttribute("id", "fx");
  expect(root).toHaveAttribute("data-testid", "fx");
  expect(root).toHaveAttribute("aria-hidden", "true");
});
