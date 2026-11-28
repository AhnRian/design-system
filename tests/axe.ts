import axe from "axe-core";
import { expect } from "vitest";

export async function expectNoA11yViolations(el: Element): Promise<void> {
  const result = await axe.run(el, {
    rules: { "color-contrast": { enabled: false } }, // jsdom은 색을 계산하지 못한다. 대비는 tokens.test.ts가 검사한다.
  });
  expect(result.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
}
