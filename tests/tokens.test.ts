import { readFileSync } from "node:fs";
import { join } from "node:path";
import { contrast } from "./contrast";

const css = readFileSync(join(import.meta.dirname, "../src/styles/tokens.css"), "utf8");

function block(selectorStart: string): Record<string, string> {
  const start = css.indexOf(selectorStart);
  if (start < 0) throw new Error(`missing block ${selectorStart}`);
  const body = css.slice(css.indexOf("{", start) + 1, css.indexOf("}", start));
  return Object.fromEntries([...body.matchAll(/(--ds-[\w-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1], m[2]!.trim()]));
}

const themes = { dark: block(":root"), light: { ...block(":root"), ...block('[data-ds-theme="light"]') } };

test('dark theme is also selectable with [data-ds-theme="dark"] (dark island inside a light page)', () => {
  expect(css).toMatch(/^:root,\s*\[data-ds-theme="dark"\]\s*\{/m);
});

test("snowflakes use the --ds-color-snow token, not a hardcoded color", () => {
  const fx = readFileSync(join(import.meta.dirname, "../src/styles/effects.css"), "utf8");
  const flake = fx.slice(fx.indexOf(".ds-snow__flake"), fx.indexOf("}", fx.indexOf(".ds-snow__flake")));
  expect(flake).toContain("var(--ds-color-snow)");
});

test("light theme redeclares --ds-focus-ring so var() resolves per theme", () => {
  expect(block('[data-ds-theme="light"]')["--ds-focus-ring"]).toBeDefined();
});

describe.each(Object.entries(themes))("%s theme", (_name, t) => {
  const bg = t["--ds-color-bg"]!;
  test.each(["--ds-color-fg", "--ds-color-fg-muted", "--ds-color-fg-subtle"])("%s on bg ≥ 4.5:1", (token) => {
    expect(contrast(t[token]!, bg)).toBeGreaterThanOrEqual(4.5);
  });
  test("on-accent text on accent ≥ 4.5:1", () => {
    expect(contrast(t["--ds-color-on-accent"]!, t["--ds-color-accent-strong"]!)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(t["--ds-color-on-accent"]!, t["--ds-color-accent"]!)).toBeGreaterThanOrEqual(4.5);
  });
  test("focus color on bg ≥ 3:1 (non-text)", () => {
    expect(contrast(t["--ds-color-focus"]!, bg)).toBeGreaterThanOrEqual(3);
  });
  test("bulb dot on bg ≥ 3:1 (non-text, WCAG 1.4.11)", () => {
    expect(contrast(t["--ds-color-bulb"]!, bg)).toBeGreaterThanOrEqual(3);
  });
  test("snowflake on bg ≥ 3:1 (non-text)", () => {
    expect(contrast(t["--ds-color-snow"]!, bg)).toBeGreaterThanOrEqual(3);
  });
  test("glow tag text on bulb ≥ 4.5:1", () => {
    // tag.css: .ds-tag--glow의 글자색은 var(--ds-color-on-bulb).
    expect(contrast(t["--ds-color-on-bulb"]!, t["--ds-color-bulb"]!)).toBeGreaterThanOrEqual(4.5);
  });
  test("danger text on bg ≥ 4.5:1", () => {
    expect(contrast(t["--ds-color-danger"]!, bg)).toBeGreaterThanOrEqual(4.5);
  });
});
