import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const axe = (page: Page) =>
  new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).exclude(".ds-fx");

/** Storybook a11y 애드온이 스토리 렌더 직후 axe를 돌리는 경우(WebKit에서 간헐적)와 겹치면 잠깐 기다렸다 다시 실행한다. */
async function analyze(builder: AxeBuilder, page: Page) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await builder.analyze();
    } catch (e) {
      if (attempt >= 4 || !String(e).includes("Axe is already running")) throw e;
      await page.waitForTimeout(400);
    }
  }
}

type Theme = "dark" | "light";

/** Storybook 스토리 iframe을 직접 연다. 테마는 툴바 전역값(globals=theme:...)으로 지정하고, a11y 애드온의 자동 axe 실행은 꺼서(a11y.manual) 테스트의 axe와 겹치지 않게 한다. */
async function openStory(page: Page, id: string, theme: Theme = "dark") {
  await page.goto(`iframe.html?id=${id}&viewMode=story&globals=theme:${theme};a11y.manual:true`);
  await expect(page.locator("#storybook-root > *").first()).toBeAttached();
  await expect(page.locator("html")).toHaveAttribute("data-ds-theme", theme);
}

const FORM = "examples-room-form--default";

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" }); // 애니메이션이 대비 계산을 흔들지 않게
});

const STORIES = [
  FORM,
  "components-button--sizes",
  "components-button--icon",
  "components-tag--variants",
  "components-tag--status",
  "components-avatar--group",
  "components-avatar--initials",
  "components-glasscard--default",
];

for (const theme of ["dark", "light"] as const) {
  for (const id of STORIES) {
    test(`${id} (${theme}) has no axe violations (incl. color contrast)`, async ({ page }) => {
      await openStory(page, id, theme);
      const { violations } = await analyze(axe(page), page);
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
    });
  }
}

test("focus ring is visible on keyboard focus", async ({ page }) => {
  await openStory(page, FORM);
  await page.keyboard.press("Tab");
  const shadow = await page.evaluate(() => getComputedStyle(document.activeElement!).boxShadow);
  expect(shadow).not.toBe("none");
});

test("stepper works with the keyboard only", async ({ page }) => {
  await openStory(page, FORM);
  const sb = page.getByRole("spinbutton", { name: "전체 인원" });
  await sb.focus();
  await page.keyboard.press("ArrowUp");
  await expect(sb).toHaveAttribute("aria-valuenow", "5");
  await page.keyboard.press("End");
  await expect(sb).toHaveAttribute("aria-valuenow", "8");
  await expect(page.getByRole("button", { name: "인원 늘리기" })).toBeDisabled();
});

test("modal traps focus, closes with Escape and restores focus", async ({ page }) => {
  await openStory(page, FORM);
  const opener = page.getByRole("button", { name: "방 만들기" });
  // Safari는 마우스 클릭으로 버튼에 포커스를 주지 않으므로 키보드로 연다(포커스 복원은 키보드 흐름의 요구사항).
  await opener.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", { name: "방 만들기" });
  await expect(dialog).toBeVisible();
  // 열린 직후 포커스는 대화상자 안에 있어야 한다.
  expect(await page.evaluate(() => document.activeElement?.closest("dialog") != null)).toBe(true);
  const visited = new Set<string>();
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press("Tab");
    // 네이티브 <dialog>는 마지막 요소에서 Tab하면 브라우저 UI로 나갈 수 있다(body가 활성).
    // 그래도 대화상자 바깥 페이지 요소에는 절대 포커스가 가지 않아야 한다. (ACCESSIBILITY.md Modal 행 참고)
    const info = await page.evaluate(() => {
      const el = document.activeElement;
      const outside = el != null && el !== document.body && el.closest("dialog") == null;
      const inside = el != null && el.closest("dialog") != null;
      const desc = el && inside ? `${el.tagName}|${el.getAttribute("aria-label") ?? ""}|${el.id}|${el.textContent?.slice(0, 20) ?? ""}` : null;
      return { outside, desc };
    });
    expect(info.outside).toBe(false);
    if (info.desc) visited.add(info.desc);
  }
  expect(visited.size).toBeGreaterThanOrEqual(2);
  const { violations } = await analyze(axe(page).include("dialog"), page);
  expect(violations).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
});

test("error message is announced and linked", async ({ page }) => {
  await openStory(page, FORM);
  const input = page.getByRole("textbox", { name: "방 이름" });
  await input.fill("가".repeat(21));
  await expect(page.getByRole("alert")).toHaveText("20자 이하로 입력해 주세요");
  await expect(input).toHaveAttribute("aria-invalid", "true");
  await expect(input).toHaveAccessibleDescription(/20자 이하로 입력해 주세요/);
});

test("twinkle animation stops when reduced motion is requested", async ({ page }) => {
  await openStory(page, "effects-ambient--twinkle-effect");
  const star = page.locator(".ds-twinkle__star").first();
  await expect(star).toBeAttached();
  expect(await star.evaluate((el) => getComputedStyle(el).animationName)).toBe("none");
});

test("modal: backdrop click closes, drag from an input to the backdrop does not", async ({ page }) => {
  await openStory(page, FORM);
  await page.getByRole("button", { name: "방 만들기" }).click();
  const dialog = page.getByRole("dialog", { name: "방 만들기" });
  await expect(dialog).toBeVisible();
  const input = dialog.getByRole("textbox", { name: "방 이름" });
  await input.fill("크리스마스 정모");
  const box = (await input.boundingBox())!;
  await page.mouse.move(box.x + box.width - 4, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(4, 4, { steps: 5 });
  await page.mouse.up();
  await expect(dialog).toBeVisible();
  await expect(input).toHaveValue("크리스마스 정모");
  await page.mouse.click(4, 4);
  await expect(dialog).toBeHidden();
});
