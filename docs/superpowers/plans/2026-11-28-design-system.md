# @black-peach-cake/design-system 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 밤거리 전구 디자인에서 범용 부분만 뽑은 React 디자인 시스템을 `@black-peach-cake/design-system`으로 배포 직전 상태(검사·문서·CI 완료)까지 만든다. npm 배포(릴리스 워크플로, Trusted Publishing)는 별도 계획으로 뺀다.

**Architecture:** 일반 CSS(토큰 `--ds-*`, 클래스 `ds-*`) 위에 동작만 붙이는 얇은 React 19 컴포넌트. tsup으로 ESM + d.ts를 만들고, CSS는 스크립트로 합친다. changesets로 버전을 관리하고 GitHub Actions에서 배포한다.

**Tech Stack:** TypeScript, React 19, tsup, vitest + jsdom + Testing Library, axe-core, Playwright + @axe-core/playwright, ESLint 9(flat), changesets, publint, @arethetypeswrong/cli, Vite(데모), GitHub Actions

**Spec:** `docs/superpowers/specs/2026-11-28-design-system-design.md`

## Global Constraints

- 패키지명 `@black-peach-cake/design-system`, 라이선스 MIT, 레포 `AhnRian/design-system`
- 패키지 매니저 pnpm, Node 22
- 런타임 `dependencies` 0개. `peerDependencies`: `react ^19`, `react-dom ^19`
- 공개 경로는 `.`, `./styles.css`, `./tokens.css` 세 개뿐
- CSS 변수는 `--ds-` 접두사, 클래스는 `ds-` 접두사, 테마 속성은 `data-ds-theme`
- `dangerouslySetInnerHTML` 사용 금지
- 화면 낭독기 문구는 영어 기본값 + prop으로 덮어쓰기
- 렌더 중 `window`·`document` 접근 금지 (effect 안에서만)
- 모든 애니메이션은 `prefers-reduced-motion: reduce`에서 멈춘다
- 커밋 메시지는 Conventional Commits

## File Structure

```
package.json, tsconfig.json, tsup.config.ts, vitest.config.ts, eslint.config.js, .gitignore, LICENSE
scripts/build-css.mjs          CSS 파일들을 순서대로 합쳐 dist/styles.css, dist/tokens.css 생성
src/index.ts                   공개 export 목록
src/internal/cx.ts             className 합치기
src/internal/safe-url.ts       URL 허용 목록 검사
src/internal/use-controllable.ts  제어/비제어 상태 훅
src/internal/random.ts         seed 기반 난수 (mulberry32)
src/components/<Name>.tsx      컴포넌트 1개당 파일 1개
src/styles/tokens.css          토큰 (어두운 기본 + 밝은 테마)
src/styles/base.css            ds-root, visually-hidden, 포커스, reduced-motion
src/styles/<name>.css          컴포넌트별 CSS
tests/setup.ts                 jest-dom, dialog 폴리필
tests/axe.ts                   expectNoA11yViolations
tests/*.test.ts(x)             테스트
docs/                          데모 페이지 (Vite)
.github/workflows/ci.yml, pages.yml
.github/dependabot.yml
.changeset/config.json
README.md, SECURITY.md, ACCESSIBILITY.md
playwright.config.ts, e2e/a11y.spec.ts   실제 브라우저 접근성 검사
```

---

### Task 1: 레포 뼈대와 도구

**Files:**
- Create: `package.json`, `tsconfig.json`, `tsup.config.ts`, `vitest.config.ts`, `eslint.config.js`, `.gitignore`, `LICENSE`, `src/index.ts`, `src/internal/cx.ts`, `tests/setup.ts`, `tests/axe.ts`, `tests/cx.test.ts`

**Interfaces:**
- Produces: `cx(...parts: Array<string | false | null | undefined>): string` (`src/internal/cx.ts`), `expectNoA11yViolations(el: Element): Promise<void>` (`tests/axe.ts`)

- [ ] **Step 1: package.json 작성**

```json
{
  "name": "@black-peach-cake/design-system",
  "version": "0.0.0",
  "description": "Night-lights themed React design system: glass surfaces, accessible form controls, ambient effects.",
  "license": "MIT",
  "author": "ahnrian",
  "repository": { "type": "git", "url": "git+https://github.com/AhnRian/design-system.git" },
  "homepage": "https://ahnrian.github.io/design-system/",
  "keywords": ["react", "design-system", "components", "accessibility", "css-variables"],
  "type": "module",
  "sideEffects": ["**/*.css"],
  "files": ["dist"],
  "exports": {
    ".": { "types": "./dist/index.d.ts", "import": "./dist/index.js" },
    "./styles.css": "./dist/styles.css",
    "./tokens.css": "./dist/tokens.css"
  },
  "publishConfig": { "access": "public", "provenance": true },
  "engines": { "node": ">=22" },
  "packageManager": "pnpm@9.15.9",
  "scripts": {
    "build": "tsup && node scripts/build-css.mjs",
    "typecheck": "tsc --noEmit",
    "lint": "eslint .",
    "test": "vitest run",
    "test:watch": "vitest",
    "check:package": "publint && attw --pack --profile esm-only",
    "demo": "vite docs",
    "demo:build": "vite build docs --outDir ../docs-dist --emptyOutDir"
  },
  "peerDependencies": { "react": "^19", "react-dom": "^19" }
}
```

- [ ] **Step 2: 개발 의존성 설치**

```bash
pnpm add -D typescript tsup vitest jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event axe-core react react-dom @types/react @types/react-dom eslint @eslint/js typescript-eslint eslint-plugin-react eslint-plugin-react-hooks eslint-plugin-jsx-a11y publint @arethetypeswrong/cli vite @vitejs/plugin-react @changesets/cli
```

Expected: `package.json`에 `devDependencies`만 생기고 `dependencies`는 없다.

- [ ] **Step 3: 설정 파일 작성**

`tsconfig.json`
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "jsx": "react-jsx",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "skipLibCheck": true,
    "isolatedModules": true,
    "verbatimModuleSyntax": true,
    "types": ["vitest/globals", "@testing-library/jest-dom"],
    "noEmit": true
  },
  "include": ["src", "tests", "docs", "*.ts"]
}
```

`tsup.config.ts`
```ts
import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm"],
  dts: true,
  sourcemap: true,
  clean: true,
  target: "es2022",
  external: ["react", "react-dom", "react/jsx-runtime"],
  banner: { js: '"use client";' },
});
```

`vitest.config.ts`
```ts
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./tests/setup.ts"],
    include: ["tests/**/*.test.{ts,tsx}"],
  },
});
```

`eslint.config.js`
```js
import js from "@eslint/js";
import tseslint from "typescript-eslint";
import react from "eslint-plugin-react";
import hooks from "eslint-plugin-react-hooks";
import a11y from "eslint-plugin-jsx-a11y";

export default tseslint.config(
  { ignores: ["dist", "docs-dist", "node_modules"] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["**/*.{ts,tsx}"],
    plugins: { react, "react-hooks": hooks, "jsx-a11y": a11y },
    settings: { react: { version: "19" } },
    rules: {
      ...hooks.configs.recommended.rules,
      ...a11y.configs.recommended.rules,
      "react/no-danger": "error",
      "react/jsx-no-script-url": "error",
      "react/jsx-no-target-blank": "error",
    },
  },
);
```

`.gitignore`
```
node_modules
dist
docs-dist
coverage
*.log
.DS_Store
```

`LICENSE`: MIT 전문, 저작권 줄은 `Copyright (c) 2026 ahnrian`.

- [ ] **Step 4: 테스트 준비 파일 작성**

`tests/setup.ts`
```ts
import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

afterEach(() => cleanup());

// jsdom은 <dialog>의 showModal/close를 구현하지 않는다.
const proto = HTMLDialogElement.prototype as HTMLDialogElement & Record<string, unknown>;
if (typeof proto.showModal !== "function") {
  proto.showModal = function (this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };
}
if (typeof proto.close !== "function") {
  proto.close = function (this: HTMLDialogElement) {
    if (!this.hasAttribute("open")) return;
    this.removeAttribute("open");
    this.dispatchEvent(new Event("close"));
  };
}
```

`tests/axe.ts`
```ts
import axe from "axe-core";
import { expect } from "vitest";

export async function expectNoA11yViolations(el: Element): Promise<void> {
  const result = await axe.run(el, {
    rules: { "color-contrast": { enabled: false } }, // jsdom은 색을 계산하지 못한다. 대비는 tokens.test.ts가 검사한다.
  });
  expect(result.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
}
```

- [ ] **Step 5: cx 실패 테스트 작성**

`tests/cx.test.ts`
```ts
import { cx } from "../src/internal/cx";

test("cx joins truthy class names with a space", () => {
  expect(cx("a", false, null, undefined, "b", "")).toBe("a b");
});
```

Run: `pnpm test`
Expected: FAIL — `Cannot find module '../src/internal/cx'`

- [ ] **Step 6: cx 구현과 빈 진입점**

`src/internal/cx.ts`
```ts
export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}
```

`src/index.ts`
```ts
export {};
```

Run: `pnpm test && pnpm typecheck && pnpm lint`
Expected: 모두 PASS

- [ ] **Step 7: 커밋**

```bash
git add -A
git commit -m "chore: 레포 뼈대와 빌드·테스트·린트 도구 설정"
```

---

### Task 2: 디자인 토큰과 기본 CSS, CSS 빌드

**Files:**
- Create: `src/styles/tokens.css`, `src/styles/base.css`, `scripts/build-css.mjs`, `tests/contrast.ts`, `tests/tokens.test.ts`

**Interfaces:**
- Produces: CSS 변수(아래 목록), 클래스 `ds-root`, `ds-visually-hidden`. `scripts/build-css.mjs`의 `ORDER` 배열 — 이후 태스크가 자기 CSS 파일명을 여기에 추가한다.

- [ ] **Step 1: 대비 계산 헬퍼와 실패 테스트 작성**

`tests/contrast.ts`
```ts
function channel(c: number): number {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}
export function luminance(hex: string): number {
  const m = /^#([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) throw new Error(`not a 6-digit hex color: ${hex}`);
  const n = parseInt(m[1]!, 16);
  return 0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255);
}
export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}
```

`tests/tokens.test.ts`
```ts
import { readFileSync } from "node:fs";
import { contrast } from "./contrast";

const css = readFileSync(new URL("../src/styles/tokens.css", import.meta.url), "utf8");

function block(selectorStart: string): Record<string, string> {
  const start = css.indexOf(selectorStart);
  if (start < 0) throw new Error(`missing block ${selectorStart}`);
  const body = css.slice(css.indexOf("{", start) + 1, css.indexOf("}", start));
  return Object.fromEntries([...body.matchAll(/(--ds-[\w-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1], m[2]!.trim()]));
}

const themes = { dark: block(":root"), light: { ...block(":root"), ...block('[data-ds-theme="light"]') } };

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
  test("danger text on bg ≥ 4.5:1", () => {
    expect(contrast(t["--ds-color-danger"]!, bg)).toBeGreaterThanOrEqual(4.5);
  });
});
```

Run: `pnpm test tests/tokens.test.ts`
Expected: FAIL — `ENOENT ... tokens.css`

- [ ] **Step 2: tokens.css 작성**

`src/styles/tokens.css`
```css
:root {
  --ds-color-bg: #0b1020;
  --ds-color-bg-top: #141d33;
  --ds-color-bg-deep: #07080c;
  --ds-color-fg: #f4f2ee;
  --ds-color-fg-muted: #c9d0dc;
  --ds-color-fg-subtle: #9aa3b5;
  --ds-color-accent: #8e2230;
  --ds-color-accent-strong: #6e1a26;
  --ds-color-accent-soft: #c24a58;
  --ds-color-on-accent: #f4f2ee;
  --ds-color-glow: #ffe2b0;
  --ds-color-bulb: #fff6e6;
  --ds-color-focus: #ffe2b0;
  --ds-color-danger: #ff9a9a;
  --ds-color-border: rgba(244, 242, 238, 0.45);
  --ds-color-border-subtle: rgba(244, 242, 238, 0.18);
  --ds-color-surface: rgba(24, 36, 66, 0.3);
  --ds-color-surface-hover: rgba(244, 242, 238, 0.08);
  --ds-color-input: rgba(7, 8, 12, 0.35);
  --ds-avatar-1: #6e1a26;
  --ds-avatar-2: #2a3550;
  --ds-avatar-3: #4a3e6a;
  --ds-avatar-4: #3e4a5c;

  --ds-font-sans: "Noto Sans KR", system-ui, -apple-system, sans-serif;
  --ds-font-hand: "Nanum Pen Script", cursive;
  --ds-font-serif: "Cormorant Garamond", Georgia, serif;

  --ds-space-1: 4px;
  --ds-space-2: 8px;
  --ds-space-3: 12px;
  --ds-space-4: 16px;
  --ds-space-5: 20px;
  --ds-space-6: 24px;
  --ds-space-8: 32px;
  --ds-space-10: 40px;

  --ds-radius-sm: 8px;
  --ds-radius-md: 12px;
  --ds-radius-lg: 16px;
  --ds-radius-xl: 24px;
  --ds-radius-full: 999px;

  --ds-shadow-lg: 0 18px 36px rgba(0, 0, 0, 0.35);
  --ds-shadow-accent: inset 0 1px 0 rgba(255, 255, 255, 0.12), 0 0 0 1px rgba(194, 74, 88, 0.35), 0 10px 26px rgba(110, 26, 38, 0.45);
  --ds-glow: 0 0 8px 3px rgba(255, 226, 176, 0.65);
  --ds-focus-ring: 0 0 0 2px var(--ds-color-bg), 0 0 0 4px var(--ds-color-focus);

  --ds-glass-bg: linear-gradient(155deg, rgba(255, 255, 255, 0.17) 0%, rgba(255, 255, 255, 0.05) 42%, rgba(255, 255, 255, 0.02) 60%, rgba(255, 255, 255, 0.09) 100%), rgba(24, 36, 66, 0.26);
  --ds-glass-blur: blur(24px) saturate(1.5);
  --ds-glass-edge: inset 0 1px 0 rgba(255, 255, 255, 0.4), inset 0 0 0 1px rgba(255, 255, 255, 0.15), inset 0 -10px 24px rgba(255, 255, 255, 0.04);
  --ds-glass-fallback: rgba(20, 29, 51, 0.92);

  --ds-duration-fast: 120ms;
  --ds-duration-base: 200ms;
  color-scheme: dark;
}

[data-ds-theme="light"] {
  --ds-color-bg: #f7f4ee;
  --ds-color-bg-top: #ffffff;
  --ds-color-bg-deep: #ebe6dc;
  --ds-color-fg: #1c2233;
  --ds-color-fg-muted: #3f4759;
  --ds-color-fg-subtle: #5a6275;
  --ds-color-on-accent: #fffaf3;
  --ds-color-focus: #8e2230;
  --ds-color-danger: #b3261e;
  --ds-color-border: rgba(28, 34, 51, 0.35);
  --ds-color-border-subtle: rgba(28, 34, 51, 0.14);
  --ds-color-surface: rgba(255, 255, 255, 0.55);
  --ds-color-surface-hover: rgba(28, 34, 51, 0.06);
  --ds-color-input: rgba(255, 255, 255, 0.8);
  --ds-glass-bg: linear-gradient(155deg, rgba(255, 255, 255, 0.85) 0%, rgba(255, 255, 255, 0.55) 100%);
  --ds-glass-edge: inset 0 1px 0 rgba(255, 255, 255, 0.9), inset 0 0 0 1px rgba(28, 34, 51, 0.08);
  --ds-glass-fallback: rgba(255, 255, 255, 0.95);
  --ds-shadow-lg: 0 18px 36px rgba(28, 34, 51, 0.14);
  color-scheme: light;
}
```

- [ ] **Step 3: 테스트 실행**

Run: `pnpm test tests/tokens.test.ts`
Expected: PASS. 실패하는 토큰이 있으면 해당 색의 명도만 조정해서 4.5:1(포커스는 3:1)을 넘긴다. 기준을 낮추지 않는다.

- [ ] **Step 4: base.css 작성**

`src/styles/base.css`
```css
.ds-root {
  color: var(--ds-color-fg);
  font-family: var(--ds-font-sans);
  background: radial-gradient(ellipse 80% 60% at 50% 0%, var(--ds-color-bg-top) 0%, var(--ds-color-bg) 45%, var(--ds-color-bg-deep) 100%);
  -webkit-font-smoothing: antialiased;
}
.ds-visually-hidden {
  position: absolute !important;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
  border: 0;
}
@keyframes ds-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) {
  .ds-root *, .ds-root *::before, .ds-root *::after,
  [class^="ds-"], [class^="ds-"]::before, [class^="ds-"]::after {
    animation-duration: 0.001ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.001ms !important;
  }
}
```

- [ ] **Step 5: CSS 빌드 스크립트**

`scripts/build-css.mjs`
```js
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

// 컴포넌트를 추가할 때 이 배열에 CSS 파일명을 추가한다. 순서 = 적용 순서.
export const ORDER = ["tokens", "base"];

const read = (name) => readFileSync(new URL(`../src/styles/${name}.css`, import.meta.url), "utf8");
mkdirSync(new URL("../dist/", import.meta.url), { recursive: true });
writeFileSync(new URL("../dist/tokens.css", import.meta.url), read("tokens"));
writeFileSync(
  new URL("../dist/styles.css", import.meta.url),
  ORDER.map((n) => `/* ${n}.css */\n${read(n)}`).join("\n"),
);
console.log(`styles.css <- ${ORDER.join(", ")}`);
```

Run: `pnpm build && ls dist`
Expected: `index.js index.d.ts styles.css tokens.css` (+ sourcemap)

- [ ] **Step 6: 커밋**

```bash
git add -A
git commit -m "feat: 밤거리 전구 토큰(어두운·밝은 테마)과 대비 테스트 추가"
```

---

### Task 3: 내부 유틸 — safeUrl, useControllableState, 난수

**Files:**
- Create: `src/internal/safe-url.ts`, `src/internal/use-controllable.ts`, `src/internal/random.ts`, `tests/safe-url.test.ts`, `tests/use-controllable.test.tsx`, `tests/random.test.ts`

**Interfaces:**
- Produces:
  - `safeUrl(url: string | undefined): string | undefined`
  - `useControllableState<T>(opts: { value?: T; defaultValue: T; onChange?: (v: T) => void }): readonly [T, (next: T) => void]`
  - `mulberry32(seed: number): () => number` (0 이상 1 미만)

- [ ] **Step 1: 실패 테스트 작성**

`tests/safe-url.test.ts`
```ts
import { safeUrl } from "../src/internal/safe-url";

test.each([
  "https://example.com/a.png",
  "http://example.com/a.png",
  "/avatars/1.png",
  "./a.png",
  "../a.png",
  "blob:https://example.com/1234",
  "data:image/png;base64,AAAA",
  "data:image/webp;base64,AAAA",
])("allows %s", (url) => {
  expect(safeUrl(url)).toBe(url);
});

test.each([
  "javascript:alert(1)",
  " JavaScript:alert(1)",
  "java\tscript:alert(1)",
  "data:text/html,<script>alert(1)</script>",
  "data:image/svg+xml,<svg onload=alert(1)>",
  "vbscript:msgbox(1)",
  "",
])("rejects %j", (url) => {
  expect(safeUrl(url)).toBeUndefined();
});

test("undefined stays undefined", () => {
  expect(safeUrl(undefined)).toBeUndefined();
});

test("trims surrounding whitespace", () => {
  expect(safeUrl("  https://example.com/a.png ")).toBe("https://example.com/a.png");
});
```

`tests/use-controllable.test.tsx`
```tsx
import { act, renderHook } from "@testing-library/react";
import { useControllableState } from "../src/internal/use-controllable";

test("uncontrolled: updates internal value and calls onChange", () => {
  const onChange = vi.fn();
  const { result } = renderHook(() => useControllableState({ defaultValue: 1, onChange }));
  act(() => result.current[1](2));
  expect(result.current[0]).toBe(2);
  expect(onChange).toHaveBeenCalledWith(2);
});

test("controlled: value comes from props, onChange still called", () => {
  const onChange = vi.fn();
  const { result, rerender } = renderHook(({ v }) => useControllableState({ value: v, defaultValue: 0, onChange }), {
    initialProps: { v: 5 },
  });
  act(() => result.current[1](6));
  expect(result.current[0]).toBe(5);
  expect(onChange).toHaveBeenCalledWith(6);
  rerender({ v: 6 });
  expect(result.current[0]).toBe(6);
});
```

`tests/random.test.ts`
```ts
import { mulberry32 } from "../src/internal/random";

test("same seed gives same sequence", () => {
  const a = mulberry32(42), b = mulberry32(42);
  expect([a(), a(), a()]).toEqual([b(), b(), b()]);
});

test("values are in [0, 1)", () => {
  const r = mulberry32(7);
  for (let i = 0; i < 1000; i++) {
    const v = r();
    expect(v).toBeGreaterThanOrEqual(0);
    expect(v).toBeLessThan(1);
  }
});
```

Run: `pnpm test`
Expected: FAIL — 모듈 없음

- [ ] **Step 2: 구현**

`src/internal/safe-url.ts`
```ts
const ALLOWED = /^(?:https?:|blob:|data:image\/(?:png|jpeg|gif|webp|avif)[;,])/i;
const RELATIVE = /^(?:\/|\.\/|\.\.\/)/;

/** 허용 목록에 있는 URL만 돌려준다. javascript:, data:image/svg+xml 등은 undefined. */
export function safeUrl(url: string | undefined): string | undefined {
  if (url == null) return undefined;
  const trimmed = url.trim();
  if (trimmed === "") return undefined;
  if (RELATIVE.test(trimmed) || ALLOWED.test(trimmed)) return trimmed;
  return undefined;
}
```

`src/internal/use-controllable.ts`
```ts
import { useCallback, useState } from "react";

export function useControllableState<T>(opts: {
  value?: T;
  defaultValue: T;
  onChange?: (v: T) => void;
}): readonly [T, (next: T) => void] {
  const { value, defaultValue, onChange } = opts;
  const [inner, setInner] = useState(defaultValue);
  const controlled = value !== undefined;
  const set = useCallback(
    (next: T) => {
      if (!controlled) setInner(next);
      onChange?.(next);
    },
    [controlled, onChange],
  );
  return [controlled ? value : inner, set] as const;
}
```

`src/internal/random.ts`
```ts
/** seed가 같으면 같은 수열 — SSR과 클라이언트에서 배경 효과 위치가 일치한다. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
```

Run: `pnpm test`
Expected: PASS

- [ ] **Step 3: 커밋**

```bash
git add -A
git commit -m "feat: safeUrl 허용 목록 검사와 제어/비제어 상태 훅 추가"
```

---

### Task 4: Button, IconButton

**Files:**
- Create: `src/components/Button.tsx`, `src/components/IconButton.tsx`, `src/styles/button.css`, `tests/button.test.tsx`
- Modify: `src/index.ts`, `scripts/build-css.mjs` (`ORDER`에 `"button"` 추가)

**Interfaces:**
- Consumes: `cx`
- Produces:
  - `Button(props: ButtonProps)`, `type ButtonProps = ComponentPropsWithRef<"button"> & { variant?: "primary" | "ghost" | "subtle"; size?: "sm" | "md" | "lg"; loading?: boolean; fullWidth?: boolean }`
  - `IconButton(props: IconButtonProps)`, `type IconButtonProps = Omit<ButtonProps, "children" | "fullWidth" | "aria-label"> & { "aria-label": string; icon: ReactNode }`

- [ ] **Step 1: 실패 테스트**

`tests/button.test.tsx`
```tsx
import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Button, IconButton } from "../src";
import { expectNoA11yViolations } from "./axe";

test("defaults to type=button so it never submits a form by accident", () => {
  render(<Button>저장</Button>);
  expect(screen.getByRole("button", { name: "저장" })).toHaveAttribute("type", "button");
});

test("applies variant, size and custom className", () => {
  render(<Button variant="ghost" size="lg" className="mine">X</Button>);
  expect(screen.getByRole("button")).toHaveClass("ds-btn", "ds-btn--ghost", "ds-btn--lg", "mine");
});

test("loading disables the button and marks it busy", async () => {
  const onClick = vi.fn();
  render(<Button loading onClick={onClick}>저장</Button>);
  const btn = screen.getByRole("button");
  expect(btn).toBeDisabled();
  expect(btn).toHaveAttribute("aria-busy", "true");
  await userEvent.click(btn);
  expect(onClick).not.toHaveBeenCalled();
});

test("forwards ref (React 19 ref prop)", () => {
  const ref = createRef<HTMLButtonElement>();
  render(<Button ref={ref}>X</Button>);
  expect(ref.current).toBeInstanceOf(HTMLButtonElement);
});

test("IconButton uses aria-label as accessible name and hides the icon", async () => {
  const { container } = render(<IconButton aria-label="닫기" icon={<svg data-testid="i" />} />);
  expect(screen.getByRole("button", { name: "닫기" })).toHaveClass("ds-btn--icon");
  expect(screen.getByTestId("i").parentElement).toHaveAttribute("aria-hidden", "true");
  await expectNoA11yViolations(container);
});
```

Run: `pnpm test tests/button.test.tsx`
Expected: FAIL — `Button` export 없음

- [ ] **Step 2: 구현**

`src/components/Button.tsx`
```tsx
import type { ComponentPropsWithRef } from "react";
import { cx } from "../internal/cx";

export type ButtonProps = ComponentPropsWithRef<"button"> & {
  variant?: "primary" | "ghost" | "subtle";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  fullWidth?: boolean;
};

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  fullWidth = false,
  disabled,
  type = "button",
  className,
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      {...rest}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cx("ds-btn", `ds-btn--${variant}`, `ds-btn--${size}`, fullWidth && "ds-btn--full", className)}
    >
      {loading && <span className="ds-spinner" aria-hidden="true" />}
      {children}
    </button>
  );
}
```

`src/components/IconButton.tsx`
```tsx
import type { ReactNode } from "react";
import { cx } from "../internal/cx";
import { Button, type ButtonProps } from "./Button";

export type IconButtonProps = Omit<ButtonProps, "children" | "fullWidth" | "aria-label"> & {
  "aria-label": string;
  icon: ReactNode;
};

export function IconButton({ icon, className, variant = "ghost", ...rest }: IconButtonProps) {
  return (
    <Button {...rest} variant={variant} className={cx("ds-btn--icon", className)}>
      <span className="ds-btn__icon" aria-hidden="true">
        {icon}
      </span>
    </Button>
  );
}
```

`src/index.ts`
```ts
export { Button, type ButtonProps } from "./components/Button";
export { IconButton, type IconButtonProps } from "./components/IconButton";
```

`src/styles/button.css`
```css
.ds-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--ds-space-2);
  border: 1px solid transparent;
  border-radius: var(--ds-radius-full);
  font-family: var(--ds-font-sans);
  font-weight: 500;
  line-height: 1;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition: transform var(--ds-duration-fast), background var(--ds-duration-base), box-shadow var(--ds-duration-base);
}
.ds-btn:focus-visible { outline: none; box-shadow: var(--ds-focus-ring); }
.ds-btn:active:not(:disabled) { transform: translateY(1px); }
.ds-btn:disabled { opacity: 0.5; cursor: not-allowed; }
.ds-btn--sm { height: 36px; padding: 0 var(--ds-space-4); font-size: 14px; }
.ds-btn--md { height: 44px; padding: 0 var(--ds-space-5); font-size: 15px; }
.ds-btn--lg { height: 52px; padding: 0 28px; font-size: 16px; }
.ds-btn--full { width: 100%; }
.ds-btn--primary {
  background: linear-gradient(180deg, var(--ds-color-accent), var(--ds-color-accent-strong));
  color: var(--ds-color-on-accent);
  box-shadow: var(--ds-shadow-accent);
}
.ds-btn--primary:focus-visible { box-shadow: var(--ds-focus-ring), var(--ds-shadow-accent); }
.ds-btn--ghost { background: transparent; color: var(--ds-color-fg); border-color: var(--ds-color-border); }
.ds-btn--ghost:hover:not(:disabled), .ds-btn--subtle:hover:not(:disabled) { background: var(--ds-color-surface-hover); }
.ds-btn--subtle { background: var(--ds-color-surface-hover); color: var(--ds-color-fg); }
.ds-btn--icon { padding: 0; aspect-ratio: 1; }
.ds-btn__icon { display: inline-flex; width: 1.25em; height: 1.25em; }
.ds-btn__icon > svg { width: 100%; height: 100%; }
.ds-spinner {
  width: 1em;
  height: 1em;
  border-radius: 50%;
  border: 2px solid currentColor;
  border-right-color: transparent;
  animation: ds-spin 0.8s linear infinite;
}
```

`scripts/build-css.mjs`: `ORDER = ["tokens", "base", "button"]`

Run: `pnpm test && pnpm typecheck && pnpm lint`
Expected: PASS

- [ ] **Step 3: 커밋**

```bash
git add -A
git commit -m "feat: Button, IconButton 추가"
```

---

### Task 5: Field, Input

**Files:**
- Create: `src/components/Field.tsx`, `src/components/Input.tsx`, `src/styles/field.css`, `tests/field.test.tsx`
- Modify: `src/index.ts`, `scripts/build-css.mjs` (`"field"` 추가)

**Interfaces:**
- Consumes: `cx`
- Produces:
  - `Field(props: FieldProps)`, `type FieldProps = { label: ReactNode; hint?: ReactNode; error?: ReactNode; required?: boolean; id?: string; className?: string; children: ReactNode }`
  - `useFieldControl(): { id: string; describedBy?: string; invalid: boolean; required?: boolean } | null` — 다른 폼 컨트롤(이후 추가될 Textarea 등)이 Field와 연결할 때 쓴다
  - `Input(props: InputProps)`, `type InputProps = ComponentPropsWithRef<"input">`

- [ ] **Step 1: 실패 테스트**

`tests/field.test.tsx`
```tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Field, Input } from "../src";
import { expectNoA11yViolations } from "./axe";

test("label is connected to the input", () => {
  render(<Field label="방 이름"><Input /></Field>);
  expect(screen.getByLabelText("방 이름")).toBeInstanceOf(HTMLInputElement);
});

test("hint is announced as description", () => {
  render(<Field label="방 이름" hint="최대 20자"><Input /></Field>);
  expect(screen.getByLabelText("방 이름")).toHaveAccessibleDescription("최대 20자");
});

test("error sets aria-invalid, is announced and joins the description", () => {
  render(<Field label="방 이름" hint="최대 20자" error="이름을 입력해 주세요"><Input /></Field>);
  const input = screen.getByLabelText("방 이름");
  expect(input).toHaveAttribute("aria-invalid", "true");
  expect(input).toHaveAccessibleDescription("최대 20자 이름을 입력해 주세요");
  expect(screen.getByRole("alert")).toHaveTextContent("이름을 입력해 주세요");
});

test("required is passed to the input and the star is hidden from screen readers", () => {
  render(<Field label="방 이름" required><Input /></Field>);
  expect(screen.getByRole("textbox", { name: "방 이름" })).toBeRequired();
});

test("user-supplied aria-describedby is kept", () => {
  render(<><p id="extra">추가 설명</p><Field label="이름" hint="힌트"><Input aria-describedby="extra" /></Field></>);
  expect(screen.getByLabelText("이름")).toHaveAccessibleDescription("힌트 추가 설명");
});

test("input renders typed HTML as plain text (no injection)", async () => {
  render(<Field label="이름"><Input /></Field>);
  const input = screen.getByLabelText("이름") as HTMLInputElement;
  await userEvent.type(input, "<img src=x onerror=alert(1)>");
  expect(input.value).toBe("<img src=x onerror=alert(1)>");
  expect(document.querySelector("img")).toBeNull();
});

test("Input works without Field", () => {
  render(<Input aria-label="검색" />);
  expect(screen.getByRole("textbox", { name: "검색" })).toHaveClass("ds-input");
});

test("no axe violations", async () => {
  const { container } = render(<Field label="방 이름" hint="최대 20자" error="오류"><Input /></Field>);
  await expectNoA11yViolations(container);
});
```

Run: `pnpm test tests/field.test.tsx`
Expected: FAIL — export 없음

- [ ] **Step 2: 구현**

`src/components/Field.tsx`
```tsx
import { createContext, useContext, useId, type ReactNode } from "react";
import { cx } from "../internal/cx";

type FieldContextValue = { id: string; describedBy?: string; invalid: boolean; required?: boolean };
const FieldContext = createContext<FieldContextValue | null>(null);

export function useFieldControl(): FieldContextValue | null {
  return useContext(FieldContext);
}

export type FieldProps = {
  label: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  id?: string;
  className?: string;
  children: ReactNode;
};

export function Field({ label, hint, error, required, id: idProp, className, children }: FieldProps) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = cx(hintId, errorId) || undefined;
  return (
    <div className={cx("ds-field", className)}>
      <label htmlFor={id} className="ds-field__label">
        {label}
        {required && <span className="ds-field__required" aria-hidden="true"> *</span>}
      </label>
      <FieldContext.Provider value={{ id, describedBy, invalid: Boolean(error), required }}>{children}</FieldContext.Provider>
      {hint && <p id={hintId} className="ds-field__hint">{hint}</p>}
      {error && <p id={errorId} className="ds-field__error" role="alert">{error}</p>}
    </div>
  );
}
```

`src/components/Input.tsx`
```tsx
import type { ComponentPropsWithRef } from "react";
import { cx } from "../internal/cx";
import { useFieldControl } from "./Field";

export type InputProps = ComponentPropsWithRef<"input">;

/** 클라이언트 검증(maxLength, pattern 등)은 편의 기능이다. 서버 검증을 대신하지 않는다. */
export function Input({ id, className, required, "aria-describedby": describedBy, "aria-invalid": invalid, ...rest }: InputProps) {
  const field = useFieldControl();
  return (
    <input
      {...rest}
      id={id ?? field?.id}
      required={required ?? field?.required}
      aria-describedby={cx(field?.describedBy, describedBy) || undefined}
      aria-invalid={invalid ?? (field?.invalid || undefined)}
      className={cx("ds-input", className)}
    />
  );
}
```

`src/index.ts`에 추가
```ts
export { Field, useFieldControl, type FieldProps } from "./components/Field";
export { Input, type InputProps } from "./components/Input";
```

`src/styles/field.css`
```css
.ds-field { display: flex; flex-direction: column; gap: var(--ds-space-2); }
.ds-field__label { font-size: 14px; font-weight: 500; color: var(--ds-color-fg); }
.ds-field__required { color: var(--ds-color-accent-soft); }
.ds-field__hint { margin: 0; font-size: 12.5px; color: var(--ds-color-fg-subtle); }
.ds-field__error { margin: 0; font-size: 12.5px; color: var(--ds-color-danger); }
.ds-input {
  height: 48px;
  padding: 0 var(--ds-space-4);
  border-radius: var(--ds-radius-md);
  border: 1px solid var(--ds-color-border-subtle);
  background: var(--ds-color-input);
  color: var(--ds-color-fg);
  font: inherit;
  font-size: 16px; /* iOS 확대 방지 */
  transition: border-color var(--ds-duration-base), box-shadow var(--ds-duration-base);
}
.ds-input::placeholder { color: var(--ds-color-fg-subtle); }
.ds-input:focus-visible { outline: none; border-color: var(--ds-color-focus); box-shadow: var(--ds-focus-ring); }
.ds-input[aria-invalid="true"] { border-color: var(--ds-color-danger); }
.ds-input:disabled { opacity: 0.5; cursor: not-allowed; }
```

`scripts/build-css.mjs`: `"field"` 추가

Run: `pnpm test && pnpm typecheck && pnpm lint`
Expected: PASS

- [ ] **Step 3: 커밋**

```bash
git add -A
git commit -m "feat: Field, Input 추가 — label·hint·error 자동 연결"
```

---

### Task 6: Tag, StatusDot

**Files:**
- Create: `src/components/Tag.tsx`, `src/components/StatusDot.tsx`, `src/styles/tag.css`, `tests/tag.test.tsx`
- Modify: `src/index.ts`, `scripts/build-css.mjs` (`"tag"` 추가)

**Interfaces:**
- Consumes: `cx`
- Produces:
  - `Tag(props: TagProps)`, `type TagProps = ComponentPropsWithRef<"span"> & { variant?: "neutral" | "accent" | "glow" }`
  - `StatusDot(props: StatusDotProps)`, `type StatusDotProps = Omit<ComponentPropsWithRef<"span">, "children"> & { status?: "live" | "idle"; label: string; hideLabel?: boolean }`

- [ ] **Step 1: 실패 테스트**

`tests/tag.test.tsx`
```tsx
import { render, screen } from "@testing-library/react";
import { StatusDot, Tag } from "../src";

test("Tag renders text with variant class", () => {
  render(<Tag variant="accent">방장</Tag>);
  expect(screen.getByText("방장")).toHaveClass("ds-tag", "ds-tag--accent");
});

test("Tag defaults to neutral", () => {
  render(<Tag>new</Tag>);
  expect(screen.getByText("new")).toHaveClass("ds-tag--neutral");
});

test("StatusDot shows the label and hides the dot", () => {
  const { container } = render(<StatusDot status="live" label="지금 3명 작성 중" />);
  expect(screen.getByText("지금 3명 작성 중")).toBeVisible();
  expect(container.querySelector(".ds-status__dot")).toHaveAttribute("aria-hidden", "true");
  expect(container.querySelector(".ds-status__dot")).toHaveClass("ds-status__dot--live");
});

test("StatusDot hideLabel keeps the label for screen readers only", () => {
  render(<StatusDot status="idle" label="쉬는 중" hideLabel />);
  expect(screen.getByText("쉬는 중")).toHaveClass("ds-visually-hidden");
});
```

Run: `pnpm test tests/tag.test.tsx`
Expected: FAIL

- [ ] **Step 2: 구현**

`src/components/Tag.tsx`
```tsx
import type { ComponentPropsWithRef } from "react";
import { cx } from "../internal/cx";

export type TagProps = ComponentPropsWithRef<"span"> & { variant?: "neutral" | "accent" | "glow" };

export function Tag({ variant = "neutral", className, ...rest }: TagProps) {
  return <span {...rest} className={cx("ds-tag", `ds-tag--${variant}`, className)} />;
}
```

`src/components/StatusDot.tsx`
```tsx
import type { ComponentPropsWithRef } from "react";
import { cx } from "../internal/cx";

export type StatusDotProps = Omit<ComponentPropsWithRef<"span">, "children"> & {
  status?: "live" | "idle";
  label: string;
  hideLabel?: boolean;
};

export function StatusDot({ status = "live", label, hideLabel = false, className, ...rest }: StatusDotProps) {
  return (
    <span {...rest} className={cx("ds-status", className)}>
      <span className={cx("ds-status__dot", `ds-status__dot--${status}`)} aria-hidden="true" />
      <span className={hideLabel ? "ds-visually-hidden" : "ds-status__label"}>{label}</span>
    </span>
  );
}
```

`src/index.ts`에 추가
```ts
export { Tag, type TagProps } from "./components/Tag";
export { StatusDot, type StatusDotProps } from "./components/StatusDot";
```

`src/styles/tag.css`
```css
.ds-tag {
  display: inline-flex;
  align-items: center;
  height: 22px;
  padding: 0 var(--ds-space-2);
  border-radius: var(--ds-radius-full);
  font-size: 11.5px;
  font-weight: 500;
  line-height: 1;
  white-space: nowrap;
}
.ds-tag--neutral { background: var(--ds-color-surface-hover); color: var(--ds-color-fg-muted); box-shadow: inset 0 0 0 1px var(--ds-color-border-subtle); }
.ds-tag--accent { background: var(--ds-color-accent); color: var(--ds-color-on-accent); }
.ds-tag--glow { background: var(--ds-color-bulb); color: #3a2a10; box-shadow: var(--ds-glow); }
.ds-status { display: inline-flex; align-items: center; gap: 7px; font-size: 12px; color: var(--ds-color-fg-muted); }
.ds-status__dot { width: 8px; height: 8px; border-radius: 50%; flex: none; }
.ds-status__dot--live { background: var(--ds-color-bulb); box-shadow: var(--ds-glow); animation: ds-twinkle 3.4s ease-in-out infinite; }
.ds-status__dot--idle { background: var(--ds-color-fg-subtle); opacity: 0.6; }
@keyframes ds-twinkle { 0%, 100% { opacity: 1; } 50% { opacity: 0.55; } }
```

`scripts/build-css.mjs`: `"tag"` 추가

Run: `pnpm test && pnpm typecheck && pnpm lint`
Expected: PASS

- [ ] **Step 3: 커밋**

```bash
git add -A
git commit -m "feat: Tag, StatusDot 추가"
```

---

### Task 7: Avatar, AvatarGroup

**Files:**
- Create: `src/components/Avatar.tsx`, `src/components/AvatarGroup.tsx`, `src/styles/avatar.css`, `tests/avatar.test.tsx`
- Modify: `src/index.ts`, `scripts/build-css.mjs` (`"avatar"` 추가)

**Interfaces:**
- Consumes: `cx`, `safeUrl`
- Produces:
  - `Avatar(props: AvatarProps)`, `type AvatarProps = Omit<ComponentPropsWithRef<"span">, "children"> & { name: string; src?: string; size?: "sm" | "md" | "lg" }`
  - `getInitials(name: string): string` (export, 테스트용)
  - `AvatarGroup(props: AvatarGroupProps)`, `type AvatarGroupProps = { children: ReactNode; max?: number; label: string; formatMore?: (n: number) => string; size?: "sm" | "md" | "lg"; className?: string }`

- [ ] **Step 1: 실패 테스트**

`tests/avatar.test.tsx`
```tsx
import { fireEvent, render, screen } from "@testing-library/react";
import { Avatar, AvatarGroup, getInitials } from "../src";
import { expectNoA11yViolations } from "./axe";

test.each([
  ["민지", "민"],
  ["Min Ji", "MJ"],
  ["  ada lovelace byron ", "AL"],
  ["😀 smile", "😀S"],
])("getInitials(%j) = %j", (name, expected) => {
  expect(getInitials(name)).toBe(expected);
});

test("image avatar uses name as alt", () => {
  render(<Avatar name="민지" src="https://example.com/a.png" />);
  expect(screen.getByRole("img", { name: "민지" })).toHaveAttribute("src", "https://example.com/a.png");
});

test("unsafe src falls back to initials, no <img>", () => {
  const { container } = render(<Avatar name="민지" src="javascript:alert(1)" />);
  expect(container.querySelector("img")).toBeNull();
  expect(screen.getByRole("img", { name: "민지" })).toHaveTextContent("민");
});

test("broken image falls back to initials", () => {
  const { container } = render(<Avatar name="Min Ji" src="https://example.com/404.png" />);
  fireEvent.error(container.querySelector("img")!);
  expect(container.querySelector("img")).toBeNull();
  expect(screen.getByRole("img", { name: "Min Ji" })).toHaveTextContent("MJ");
});

test("same name always gets the same color slot", () => {
  const { container: a } = render(<Avatar name="민지" />);
  const { container: b } = render(<Avatar name="민지" />);
  expect(a.firstElementChild!.className).toBe(b.firstElementChild!.className);
});

test("AvatarGroup shows max avatars and a +N counter", async () => {
  const { container } = render(
    <AvatarGroup label="참여자" max={2}>
      <Avatar name="가" /><Avatar name="나" /><Avatar name="다" /><Avatar name="라" />
    </AvatarGroup>,
  );
  expect(screen.getByRole("group", { name: "참여자" })).toBeInTheDocument();
  expect(screen.getAllByRole("img")).toHaveLength(3);
  expect(screen.getByRole("img", { name: "2 more" })).toHaveTextContent("+2");
  await expectNoA11yViolations(container);
});

test("AvatarGroup formatMore overrides the counter label (i18n)", () => {
  render(
    <AvatarGroup label="참여자" max={1} formatMore={(n) => `외 ${n}명`}>
      <Avatar name="가" /><Avatar name="나" />
    </AvatarGroup>,
  );
  expect(screen.getByRole("img", { name: "외 1명" })).toBeInTheDocument();
});
```

Run: `pnpm test tests/avatar.test.tsx`
Expected: FAIL

- [ ] **Step 2: 구현**

`src/components/Avatar.tsx`
```tsx
import { useState, type ComponentPropsWithRef } from "react";
import { cx } from "../internal/cx";
import { safeUrl } from "../internal/safe-url";

export type AvatarProps = Omit<ComponentPropsWithRef<"span">, "children"> & {
  name: string;
  src?: string;
  size?: "sm" | "md" | "lg";
};

export function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => Array.from(word)[0] ?? "")
    .join("")
    .toUpperCase();
}

function colorSlot(name: string): number {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.codePointAt(0)!) >>> 0;
  return (h % 4) + 1;
}

export function Avatar({ name, src, size = "md", className, ...rest }: AvatarProps) {
  const url = safeUrl(src);
  const [failedUrl, setFailedUrl] = useState<string | undefined>();
  const showImage = url !== undefined && failedUrl !== url;
  const classes = cx("ds-avatar", `ds-avatar--${size}`, `ds-avatar--c${colorSlot(name)}`, className);

  if (showImage) {
    return (
      <span {...rest} className={classes}>
        <img src={url} alt={name} onError={() => setFailedUrl(url)} />
      </span>
    );
  }
  return (
    <span {...rest} className={classes} role="img" aria-label={name}>
      <span aria-hidden="true">{getInitials(name)}</span>
    </span>
  );
}
```

`src/components/AvatarGroup.tsx`
```tsx
import { Children, type ReactNode } from "react";
import { cx } from "../internal/cx";

export type AvatarGroupProps = {
  children: ReactNode;
  max?: number;
  label: string;
  formatMore?: (n: number) => string;
  size?: "sm" | "md" | "lg";
  className?: string;
};

export function AvatarGroup({ children, max = 4, label, formatMore = (n) => `${n} more`, size = "md", className }: AvatarGroupProps) {
  const items = Children.toArray(children);
  const shown = items.slice(0, max);
  const extra = items.length - shown.length;
  return (
    <div role="group" aria-label={label} className={cx("ds-avatar-group", className)}>
      {shown}
      {extra > 0 && (
        <span className={cx("ds-avatar", `ds-avatar--${size}`, "ds-avatar--more")} role="img" aria-label={formatMore(extra)}>
          <span aria-hidden="true">+{extra}</span>
        </span>
      )}
    </div>
  );
}
```

`src/index.ts`에 추가
```ts
export { Avatar, getInitials, type AvatarProps } from "./components/Avatar";
export { AvatarGroup, type AvatarGroupProps } from "./components/AvatarGroup";
```

`src/styles/avatar.css`
```css
.ds-avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  overflow: hidden;
  border-radius: 50%;
  color: var(--ds-color-on-accent);
  font-weight: 500;
  box-shadow: 0 0 0 1.5px var(--ds-color-border);
  user-select: none;
}
.ds-avatar img { width: 100%; height: 100%; object-fit: cover; }
.ds-avatar--sm { width: 28px; height: 28px; font-size: 11px; }
.ds-avatar--md { width: 36px; height: 36px; font-size: 13px; }
.ds-avatar--lg { width: 48px; height: 48px; font-size: 17px; }
.ds-avatar--c1 { background: var(--ds-avatar-1); }
.ds-avatar--c2 { background: var(--ds-avatar-2); }
.ds-avatar--c3 { background: var(--ds-avatar-3); }
.ds-avatar--c4 { background: var(--ds-avatar-4); }
.ds-avatar--more { background: var(--ds-color-surface-hover); color: var(--ds-color-fg-muted); }
.ds-avatar-group { display: inline-flex; align-items: center; }
.ds-avatar-group > .ds-avatar + .ds-avatar { margin-left: -8px; }
```

`scripts/build-css.mjs`: `"avatar"` 추가

Run: `pnpm test && pnpm typecheck && pnpm lint`
Expected: PASS

- [ ] **Step 3: 커밋**

```bash
git add -A
git commit -m "feat: Avatar, AvatarGroup 추가 — 안전하지 않은 src는 이니셜로 대체"
```

---

### Task 8: Stepper

**Files:**
- Create: `src/components/Stepper.tsx`, `src/styles/stepper.css`, `tests/stepper.test.tsx`
- Modify: `src/index.ts`, `scripts/build-css.mjs` (`"stepper"` 추가)

**Interfaces:**
- Consumes: `cx`, `useControllableState`, `IconButton`
- Produces: `Stepper(props: StepperProps)`, 
  `type StepperProps = { label: string; min: number; max: number; step?: number; value?: number; defaultValue?: number; onValueChange?: (v: number) => void; format?: (v: number) => ReactNode; valueText?: (v: number) => string; decrementLabel?: string; incrementLabel?: string; disabled?: boolean; className?: string }`

- [ ] **Step 1: 실패 테스트**

`tests/stepper.test.tsx`
```tsx
import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Stepper } from "../src";
import { expectNoA11yViolations } from "./axe";

const setup = (props: Partial<Parameters<typeof Stepper>[0]> = {}) =>
  render(<Stepper label="전체 인원" min={2} max={8} defaultValue={4} {...props} />);

test("exposes a spinbutton with range values", () => {
  setup();
  const sb = screen.getByRole("spinbutton", { name: "전체 인원" });
  expect(sb).toHaveAttribute("aria-valuemin", "2");
  expect(sb).toHaveAttribute("aria-valuemax", "8");
  expect(sb).toHaveAttribute("aria-valuenow", "4");
});

test("buttons change the value and call onValueChange", async () => {
  const onValueChange = vi.fn();
  setup({ onValueChange });
  await userEvent.click(screen.getByRole("button", { name: "Increase" }));
  expect(screen.getByRole("spinbutton")).toHaveAttribute("aria-valuenow", "5");
  expect(onValueChange).toHaveBeenLastCalledWith(5);
  await userEvent.click(screen.getByRole("button", { name: "Decrease" }));
  expect(screen.getByRole("spinbutton")).toHaveAttribute("aria-valuenow", "4");
});

test("keyboard: arrows, Home, End", async () => {
  setup();
  const sb = screen.getByRole("spinbutton");
  sb.focus();
  await userEvent.keyboard("{ArrowUp}{ArrowRight}");
  expect(sb).toHaveAttribute("aria-valuenow", "6");
  await userEvent.keyboard("{ArrowDown}");
  expect(sb).toHaveAttribute("aria-valuenow", "5");
  await userEvent.keyboard("{End}");
  expect(sb).toHaveAttribute("aria-valuenow", "8");
  await userEvent.keyboard("{Home}");
  expect(sb).toHaveAttribute("aria-valuenow", "2");
});

test("clamps at bounds and disables the matching button", async () => {
  setup({ defaultValue: 8 });
  expect(screen.getByRole("button", { name: "Increase" })).toBeDisabled();
  screen.getByRole("spinbutton").focus();
  await userEvent.keyboard("{ArrowUp}");
  expect(screen.getByRole("spinbutton")).toHaveAttribute("aria-valuenow", "8");
});

test("controlled mode follows the value prop", async () => {
  function Controlled() {
    const [n, setN] = useState(3);
    return <><Stepper label="인원" min={2} max={8} value={n} onValueChange={setN} /><output>{n}</output></>;
  }
  render(<Controlled />);
  await userEvent.click(screen.getByRole("button", { name: "Increase" }));
  expect(screen.getByRole("status")).toHaveTextContent("4");
});

test("labels and value text are overridable (i18n)", () => {
  setup({ decrementLabel: "줄이기", incrementLabel: "늘리기", valueText: (v) => `${v}명` });
  expect(screen.getByRole("button", { name: "줄이기" })).toBeInTheDocument();
  expect(screen.getByRole("spinbutton")).toHaveAttribute("aria-valuetext", "4명");
});

test("no axe violations", async () => {
  const { container } = setup();
  await expectNoA11yViolations(container);
});
```

Run: `pnpm test tests/stepper.test.tsx`
Expected: FAIL

- [ ] **Step 2: 구현**

`src/components/Stepper.tsx`
```tsx
import { useId, useState, type KeyboardEvent, type ReactNode } from "react";
import { cx } from "../internal/cx";
import { useControllableState } from "../internal/use-controllable";
import { IconButton } from "./IconButton";

export type StepperProps = {
  label: string;
  min: number;
  max: number;
  step?: number;
  value?: number;
  defaultValue?: number;
  onValueChange?: (v: number) => void;
  format?: (v: number) => ReactNode;
  valueText?: (v: number) => string;
  decrementLabel?: string;
  incrementLabel?: string;
  disabled?: boolean;
  className?: string;
};

const Minus = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 12h12" /></svg>
);
const Plus = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 12h12M12 6v12" /></svg>
);

export function Stepper({
  label, min, max, step = 1, value, defaultValue, onValueChange, format, valueText,
  decrementLabel = "Decrease", incrementLabel = "Increase", disabled = false, className,
}: StepperProps) {
  const labelId = useId();
  const [current, setCurrent] = useControllableState({ value, defaultValue: defaultValue ?? min, onChange: onValueChange });
  const [announce, setAnnounce] = useState("");
  const clamp = (n: number) => Math.min(max, Math.max(min, n));

  const commit = (next: number) => {
    const v = clamp(next);
    if (v === current) return;
    setCurrent(v);
    setAnnounce(valueText ? valueText(v) : String(v));
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    const map: Record<string, number> = {
      ArrowUp: current + step, ArrowRight: current + step,
      ArrowDown: current - step, ArrowLeft: current - step,
      Home: min, End: max,
    };
    const next = map[e.key];
    if (next === undefined) return;
    e.preventDefault();
    commit(next);
  };

  return (
    <div className={cx("ds-stepper", disabled && "ds-stepper--disabled", className)}>
      <span id={labelId} className="ds-stepper__label">{label}</span>
      <div className="ds-stepper__row">
        <IconButton
          aria-label={decrementLabel} icon={<Minus />} size="sm" tabIndex={-1}
          disabled={disabled || current <= min} onClick={() => commit(current - step)}
        />
        <div
          role="spinbutton"
          tabIndex={disabled ? -1 : 0}
          aria-labelledby={labelId}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={current}
          aria-valuetext={valueText?.(current)}
          aria-disabled={disabled || undefined}
          className="ds-stepper__value"
          onKeyDown={onKeyDown}
        >
          {format ? format(current) : current}
        </div>
        <IconButton
          aria-label={incrementLabel} icon={<Plus />} size="sm" tabIndex={-1}
          disabled={disabled || current >= max} onClick={() => commit(current + step)}
        />
      </div>
      <span className="ds-visually-hidden" aria-live="polite">{announce}</span>
    </div>
  );
}
```

`src/index.ts`에 추가
```ts
export { Stepper, type StepperProps } from "./components/Stepper";
```

`src/styles/stepper.css`
```css
.ds-stepper { display: flex; align-items: center; justify-content: space-between; gap: var(--ds-space-4); }
.ds-stepper__label { font-size: 14px; font-weight: 500; }
.ds-stepper__row { display: inline-flex; align-items: center; gap: var(--ds-space-3); }
.ds-stepper__value {
  min-width: 2.5ch;
  text-align: center;
  font-family: var(--ds-font-hand);
  font-size: 30px;
  line-height: 1;
  border-radius: var(--ds-radius-sm);
}
.ds-stepper__value:focus-visible { outline: none; box-shadow: var(--ds-focus-ring); }
.ds-stepper--disabled { opacity: 0.5; }
```

`scripts/build-css.mjs`: `"stepper"` 추가

Run: `pnpm test && pnpm typecheck && pnpm lint`
Expected: PASS. `jsx-a11y`가 spinbutton의 `tabIndex`를 경고하면 `interactive-supports-focus`·`role-has-required-aria-props` 규칙 메시지를 확인하고, 필수 aria 속성이 모두 있으므로 그대로 둔다.

- [ ] **Step 3: 커밋**

```bash
git add -A
git commit -m "feat: Stepper 추가 — spinbutton 키보드 조작과 값 변경 안내"
```

---

### Task 9: GlassCard

**Files:**
- Create: `src/components/GlassCard.tsx`, `src/styles/glass.css`, `tests/glass.test.tsx`
- Modify: `src/index.ts`, `scripts/build-css.mjs` (`"glass"` 추가)

**Interfaces:**
- Consumes: `cx`
- Produces: `GlassCard(props: GlassCardProps)`, `type GlassCardProps = ComponentPropsWithRef<"div"> & { as?: "div" | "section" | "article" | "aside" | "li"; padding?: "none" | "sm" | "md" | "lg" }`

- [ ] **Step 1: 실패 테스트**

`tests/glass.test.tsx`
```tsx
import { render, screen } from "@testing-library/react";
import { GlassCard } from "../src";

test("renders a div with glass classes by default", () => {
  render(<GlassCard data-testid="c">내용</GlassCard>);
  const el = screen.getByTestId("c");
  expect(el.tagName).toBe("DIV");
  expect(el).toHaveClass("ds-glass", "ds-glass--pad-md");
});

test("as changes the element", () => {
  render(<GlassCard as="section" aria-label="방 만들기">x</GlassCard>);
  expect(screen.getByRole("region", { name: "방 만들기" }).tagName).toBe("SECTION");
});
```

Run: `pnpm test tests/glass.test.tsx`
Expected: FAIL

- [ ] **Step 2: 구현**

`src/components/GlassCard.tsx`
```tsx
import type { ComponentPropsWithRef } from "react";
import { cx } from "../internal/cx";

export type GlassCardProps = ComponentPropsWithRef<"div"> & {
  as?: "div" | "section" | "article" | "aside" | "li";
  padding?: "none" | "sm" | "md" | "lg";
};

export function GlassCard({ as: Comp = "div", padding = "md", className, ...rest }: GlassCardProps) {
  return <Comp {...(rest as ComponentPropsWithRef<"div">)} className={cx("ds-glass", `ds-glass--pad-${padding}`, className)} />;
}
```

`src/index.ts`에 추가
```ts
export { GlassCard, type GlassCardProps } from "./components/GlassCard";
```

`src/styles/glass.css`
```css
.ds-glass {
  position: relative;
  border-radius: var(--ds-radius-xl);
  background: var(--ds-glass-fallback);
  box-shadow: var(--ds-glass-edge), var(--ds-shadow-lg);
  color: var(--ds-color-fg);
}
@supports ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .ds-glass {
    background: var(--ds-glass-bg);
    -webkit-backdrop-filter: var(--ds-glass-blur);
    backdrop-filter: var(--ds-glass-blur);
  }
}
@media (prefers-reduced-transparency: reduce) {
  .ds-glass { background: var(--ds-glass-fallback); -webkit-backdrop-filter: none; backdrop-filter: none; }
}
.ds-glass--pad-none { padding: 0; }
.ds-glass--pad-sm { padding: var(--ds-space-3); }
.ds-glass--pad-md { padding: var(--ds-space-5); }
.ds-glass--pad-lg { padding: var(--ds-space-8); }
```

`scripts/build-css.mjs`: `"glass"` 추가

Run: `pnpm test && pnpm typecheck && pnpm lint`
Expected: PASS

- [ ] **Step 3: 커밋**

```bash
git add -A
git commit -m "feat: GlassCard 추가 — blur 미지원·투명도 줄이기 설정 대비"
```

---

### Task 10: Modal

**Files:**
- Create: `src/components/Modal.tsx`, `src/styles/modal.css`, `tests/modal.test.tsx`
- Modify: `src/index.ts`, `scripts/build-css.mjs` (`"modal"` 추가)

**Interfaces:**
- Consumes: `cx`, `IconButton`
- Produces: `Modal(props: ModalProps)`, `type ModalProps = { open: boolean; onOpenChange: (open: boolean) => void; title: ReactNode; description?: ReactNode; children?: ReactNode; closeLabel?: string; className?: string }`

- [ ] **Step 1: 실패 테스트**

`tests/modal.test.tsx`
```tsx
import { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Button, Modal } from "../src";
import { expectNoA11yViolations } from "./axe";

function Demo({ onOpenChange }: { onOpenChange?: (o: boolean) => void }) {
  const [open, setOpen] = useState(false);
  const change = (o: boolean) => { setOpen(o); onOpenChange?.(o); };
  return (
    <>
      <Button onClick={() => setOpen(true)}>열기</Button>
      <Modal open={open} onOpenChange={change} title="방 만들기" description="이름과 인원을 정해요">
        <p>본문</p>
      </Modal>
    </>
  );
}

test("opens a labelled dialog", async () => {
  render(<Demo />);
  await userEvent.click(screen.getByRole("button", { name: "열기" }));
  const dialog = screen.getByRole("dialog", { name: "방 만들기" });
  expect(dialog).toHaveAttribute("open");
  expect(dialog).toHaveAccessibleDescription("이름과 인원을 정해요");
});

test("close button closes and restores focus to the opener", async () => {
  render(<Demo />);
  const opener = screen.getByRole("button", { name: "열기" });
  await userEvent.click(opener);
  await userEvent.click(screen.getByRole("button", { name: "Close" }));
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(opener).toHaveFocus();
});

test("Escape (cancel event) asks to close", async () => {
  const onOpenChange = vi.fn();
  render(<Demo onOpenChange={onOpenChange} />);
  await userEvent.click(screen.getByRole("button", { name: "열기" }));
  fireEvent(screen.getByRole("dialog"), new Event("cancel", { cancelable: true }));
  expect(onOpenChange).toHaveBeenCalledWith(false);
});

test("clicking the backdrop (the dialog element itself) closes", async () => {
  const onOpenChange = vi.fn();
  render(<Demo onOpenChange={onOpenChange} />);
  await userEvent.click(screen.getByRole("button", { name: "열기" }));
  fireEvent.click(screen.getByRole("dialog"));
  expect(onOpenChange).toHaveBeenCalledWith(false);
});

test("clicking inside content does not close", async () => {
  const onOpenChange = vi.fn();
  render(<Demo onOpenChange={onOpenChange} />);
  await userEvent.click(screen.getByRole("button", { name: "열기" }));
  await userEvent.click(screen.getByText("본문"));
  expect(onOpenChange).not.toHaveBeenCalled();
});

test("no axe violations when open", async () => {
  const { container } = render(<Demo />);
  await userEvent.click(screen.getByRole("button", { name: "열기" }));
  await expectNoA11yViolations(container);
});
```

Run: `pnpm test tests/modal.test.tsx`
Expected: FAIL

- [ ] **Step 2: 구현**

`src/components/Modal.tsx`
```tsx
import { useEffect, useId, useRef, type ReactNode } from "react";
import { cx } from "../internal/cx";
import { IconButton } from "./IconButton";

export type ModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  closeLabel?: string;
  className?: string;
};

const Close = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
);

export function Modal({ open, onOpenChange, title, description, children, closeLabel = "Close", className }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      returnFocus.current = document.activeElement as HTMLElement | null;
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions -- 배경 클릭 닫기. 키보드는 Esc(cancel)로 처리된다.
    <dialog
      ref={ref}
      className={cx("ds-modal", className)}
      aria-labelledby={titleId}
      aria-describedby={description ? descId : undefined}
      onCancel={(e) => {
        e.preventDefault();
        onOpenChange(false);
      }}
      onClose={() => {
        returnFocus.current?.focus();
        returnFocus.current = null;
        if (open) onOpenChange(false);
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onOpenChange(false);
      }}
    >
      {open && (
        <div className="ds-modal__panel">
          <div className="ds-modal__header">
            <h2 id={titleId} className="ds-modal__title">{title}</h2>
            <IconButton aria-label={closeLabel} icon={<Close />} size="sm" variant="subtle" onClick={() => onOpenChange(false)} />
          </div>
          {description && <p id={descId} className="ds-modal__desc">{description}</p>}
          {children}
        </div>
      )}
    </dialog>
  );
}
```

`src/index.ts`에 추가
```ts
export { Modal, type ModalProps } from "./components/Modal";
```

`src/styles/modal.css`
```css
.ds-modal {
  width: min(100% - 32px, 420px);
  max-height: calc(100dvh - 48px);
  padding: 0;
  border: none;
  border-radius: var(--ds-radius-xl);
  background: var(--ds-glass-fallback);
  color: var(--ds-color-fg);
  box-shadow: var(--ds-glass-edge), var(--ds-shadow-lg);
  overflow: auto;
}
@supports ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .ds-modal { background: var(--ds-glass-bg); -webkit-backdrop-filter: var(--ds-glass-blur); backdrop-filter: var(--ds-glass-blur); }
}
.ds-modal::backdrop { background: rgba(7, 8, 12, 0.55); }
.ds-modal[open] { animation: ds-modal-in var(--ds-duration-base) ease-out; }
@keyframes ds-modal-in { from { opacity: 0; transform: translateY(8px) scale(0.98); } }
.ds-modal__panel { padding: var(--ds-space-6) var(--ds-space-5) var(--ds-space-5); display: flex; flex-direction: column; gap: var(--ds-space-4); }
.ds-modal__header { display: flex; align-items: center; justify-content: space-between; gap: var(--ds-space-3); }
.ds-modal__title { margin: 0; font-family: var(--ds-font-hand); font-weight: 400; font-size: 30px; line-height: 1.1; }
.ds-modal__desc { margin: calc(-1 * var(--ds-space-2)) 0 0; font-size: 14px; color: var(--ds-color-fg-muted); }
@media (max-width: 480px) {
  .ds-modal { margin: auto auto 0; width: 100%; max-width: none; border-radius: var(--ds-radius-xl) var(--ds-radius-xl) 0 0; }
}
```

`scripts/build-css.mjs`: `"modal"` 추가

Run: `pnpm test && pnpm typecheck && pnpm lint`
Expected: PASS

- [ ] **Step 3: 커밋**

```bash
git add -A
git commit -m "feat: Modal 추가 — 네이티브 dialog, Esc·배경 클릭 닫기, 포커스 복원"
```

---

### Task 11: 배경 효과 — Bokeh, Twinkle, Snowfall

**Files:**
- Create: `src/effects/Bokeh.tsx`, `src/effects/Twinkle.tsx`, `src/effects/Snowfall.tsx`, `src/styles/effects.css`, `tests/effects.test.tsx`
- Modify: `src/index.ts`, `scripts/build-css.mjs` (`"effects"` 추가)

**Interfaces:**
- Consumes: `cx`, `mulberry32`
- Produces: `type EffectProps = { count?: number; seed?: number; className?: string }`, `Bokeh(props: EffectProps & { warm?: boolean })`, `Twinkle(props: EffectProps)`, `Snowfall(props: EffectProps)`

- [ ] **Step 1: 실패 테스트**

`tests/effects.test.tsx`
```tsx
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
```

Run: `pnpm test tests/effects.test.tsx`
Expected: FAIL

- [ ] **Step 2: 구현**

`src/effects/Bokeh.tsx`
```tsx
import { useMemo, type CSSProperties } from "react";
import { cx } from "../internal/cx";
import { mulberry32 } from "../internal/random";

export type EffectProps = { count?: number; seed?: number; className?: string };

export function Bokeh({ count = 14, seed = 1, warm = true, className }: EffectProps & { warm?: boolean }) {
  const dots = useMemo(() => {
    const r = mulberry32(seed);
    return Array.from({ length: count }, () => ({
      "--x": `${(r() * 100).toFixed(2)}%`,
      "--y": `${(r() * 100).toFixed(2)}%`,
      "--size": `${(24 + r() * 90).toFixed(0)}px`,
      "--o": (0.08 + r() * 0.22).toFixed(2),
    }));
  }, [count, seed]);
  return (
    <div aria-hidden="true" className={cx("ds-fx", "ds-bokeh", warm && "ds-bokeh--warm", className)}>
      {dots.map((s, i) => <span key={i} className="ds-bokeh__dot" style={s as CSSProperties} />)}
    </div>
  );
}
```

`src/effects/Twinkle.tsx`
```tsx
import { useMemo, type CSSProperties } from "react";
import { cx } from "../internal/cx";
import { mulberry32 } from "../internal/random";
import type { EffectProps } from "./Bokeh";

export function Twinkle({ count = 30, seed = 1, className }: EffectProps) {
  const stars = useMemo(() => {
    const r = mulberry32(seed);
    return Array.from({ length: count }, () => ({
      "--x": `${(r() * 100).toFixed(2)}%`,
      "--y": `${(r() * 60).toFixed(2)}%`,
      "--size": `${(1 + r() * 2).toFixed(1)}px`,
      "--dur": `${(2.4 + r() * 3).toFixed(1)}s`,
      "--delay": `-${(r() * 5).toFixed(1)}s`,
    }));
  }, [count, seed]);
  return (
    <div aria-hidden="true" className={cx("ds-fx", "ds-twinkle", className)}>
      {stars.map((s, i) => <span key={i} className="ds-twinkle__star" style={s as CSSProperties} />)}
    </div>
  );
}
```

`src/effects/Snowfall.tsx`
```tsx
import { useMemo, type CSSProperties } from "react";
import { cx } from "../internal/cx";
import { mulberry32 } from "../internal/random";
import type { EffectProps } from "./Bokeh";

export function Snowfall({ count = 60, seed = 1, className }: EffectProps) {
  const flakes = useMemo(() => {
    const r = mulberry32(seed);
    return Array.from({ length: count }, () => ({
      "--x": `${(r() * 100).toFixed(2)}%`,
      "--size": `${(1.5 + r() * 3).toFixed(1)}px`,
      "--dur": `${(8 + r() * 10).toFixed(1)}s`,
      "--delay": `-${(r() * 18).toFixed(1)}s`,
      "--drift": `${(r() * 40 - 20).toFixed(0)}px`,
      "--o": (0.4 + r() * 0.5).toFixed(2),
    }));
  }, [count, seed]);
  return (
    <div aria-hidden="true" className={cx("ds-fx", "ds-snow", className)}>
      {flakes.map((s, i) => <span key={i} className="ds-snow__flake" style={s as CSSProperties} />)}
    </div>
  );
}
```

`src/index.ts`에 추가
```ts
export { Bokeh, type EffectProps } from "./effects/Bokeh";
export { Twinkle } from "./effects/Twinkle";
export { Snowfall } from "./effects/Snowfall";
```

`src/styles/effects.css`
```css
.ds-fx { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
.ds-bokeh__dot {
  position: absolute; left: var(--x); top: var(--y);
  width: var(--size); height: var(--size); margin: calc(var(--size) / -2) 0 0 calc(var(--size) / -2);
  border-radius: 50%; opacity: var(--o); filter: blur(6px);
  background: radial-gradient(circle, rgba(201, 208, 220, 0.9), transparent 70%);
}
.ds-bokeh--warm .ds-bokeh__dot { background: radial-gradient(circle, rgba(255, 226, 176, 0.95), transparent 70%); }
.ds-twinkle__star {
  position: absolute; left: var(--x); top: var(--y); width: var(--size); height: var(--size);
  border-radius: 50%; background: var(--ds-color-bulb);
  animation: ds-twinkle var(--dur) ease-in-out var(--delay) infinite;
}
.ds-snow__flake {
  position: absolute; top: -10px; left: var(--x); width: var(--size); height: var(--size);
  border-radius: 50%; background: #fff; opacity: var(--o);
  animation: ds-fall var(--dur) linear var(--delay) infinite; will-change: transform;
}
@keyframes ds-fall { to { transform: translate3d(var(--drift), calc(100vh + 20px), 0); } }
@keyframes ds-twinkle { 0%, 100% { opacity: 1; } 50% { opacity: 0.55; } }
@media (prefers-reduced-motion: reduce) {
  .ds-snow { display: none; }
  .ds-twinkle__star { animation: none; }
}
```

`scripts/build-css.mjs`: `"effects"` 추가 (최종 `ORDER = ["tokens", "base", "button", "field", "tag", "avatar", "stepper", "glass", "modal", "effects"]`)

Run: `pnpm test && pnpm typecheck && pnpm lint`
Expected: PASS

- [ ] **Step 3: 커밋**

```bash
git add -A
git commit -m "feat: Bokeh, Twinkle, Snowfall 배경 효과 추가 — seed 기반, 동작 줄이기 존중"
```

---

### Task 12: 패키지 구조 검증과 공개 API 고정

**Files:**
- Create: `tests/exports.test.ts`, `scripts/smoke.mjs`
- Modify: `package.json` (`scripts.smoke`)

**Interfaces:**
- Consumes: Task 4–11의 모든 export

- [ ] **Step 1: 공개 API 스냅샷 테스트**

`tests/exports.test.ts`
```ts
import * as ds from "../src";

test("public API is exactly this list (changing it needs a changeset)", () => {
  expect(Object.keys(ds).sort()).toEqual([
    "Avatar", "AvatarGroup", "Bokeh", "Button", "Field", "GlassCard", "IconButton", "Input",
    "Modal", "Snowfall", "StatusDot", "Stepper", "Tag", "Twinkle", "getInitials", "useFieldControl",
  ]);
});
```

Run: `pnpm test tests/exports.test.ts`
Expected: PASS

- [ ] **Step 2: 빌드 결과 스모크 테스트**

`scripts/smoke.mjs`
```js
// 빌드된 dist를 실제 사용자처럼 불러와 서버 렌더링해 본다.
import { readFileSync } from "node:fs";
import { createElement as h } from "react";
import { renderToString } from "react-dom/server";

const ds = await import("../dist/index.js");
const html = renderToString(h(ds.Button, null, "ok"));
if (!html.includes("ds-btn")) throw new Error("Button did not render");

const js = readFileSync(new URL("../dist/index.js", import.meta.url), "utf8");
if (!js.startsWith('"use client"')) throw new Error('missing "use client" banner');

const css = readFileSync(new URL("../dist/styles.css", import.meta.url), "utf8");
for (const cls of [".ds-btn", ".ds-input", ".ds-modal", ".ds-snow__flake", "--ds-color-bg"]) {
  if (!css.includes(cls)) throw new Error(`styles.css missing ${cls}`);
}
console.log("smoke ok");
```

`package.json` scripts에 추가: `"smoke": "node scripts/smoke.mjs"`

Run: `pnpm build && pnpm smoke && pnpm check:package`
Expected: `smoke ok`, publint "All good!", attw 모든 해석 경로 🟢. attw가 `node10`에서 실패하면 `--profile esm-only`가 적용됐는지 확인한다.

- [ ] **Step 3: 패키지 내용 확인**

Run: `pnpm pack --dry-run`
Expected: `dist/` 파일, `package.json`, `README.md`, `LICENSE`만 포함. `src/`, `tests/`, `docs/`는 없음.

- [ ] **Step 4: 커밋**

```bash
git add -A
git commit -m "test: 공개 API 목록 고정과 빌드 결과 스모크 테스트 추가"
```

---

### Task 13: 데모 페이지

**Files:**
- Create: `docs/index.html`, `docs/main.tsx`, `docs/vite.config.ts`, `docs/demo.css`

**Interfaces:**
- Consumes: 모든 컴포넌트 (`../src`에서 직접 import), `../src/styles/*.css`

- [ ] **Step 1: Vite 설정과 진입 HTML**

`docs/vite.config.ts`
```ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({ plugins: [react()], base: "/design-system/" });
```

`docs/index.html`
```html
<!doctype html>
<html lang="ko">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>design-system</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link href="https://fonts.googleapis.com/css2?family=Nanum+Pen+Script&family=Noto+Sans+KR:wght@300;400;500;700&family=Cormorant+Garamond:ital@1&display=swap" rel="stylesheet" />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="./main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 2: 데모 화면**

`docs/demo.css`
```css
body { margin: 0; }
.demo { position: relative; min-height: 100dvh; padding: 48px 16px 80px; }
.demo__inner { position: relative; max-width: 720px; margin: 0 auto; display: grid; gap: 24px; }
.demo__row { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
.demo h1 { margin: 0; font-family: var(--ds-font-hand); font-weight: 400; font-size: 56px; }
.demo h2 { margin: 0 0 12px; font-size: 15px; font-weight: 500; color: var(--ds-color-fg-muted); }
```

`docs/main.tsx`
```tsx
import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import "../src/styles/tokens.css";
import "../src/styles/base.css";
import "../src/styles/button.css";
import "../src/styles/field.css";
import "../src/styles/tag.css";
import "../src/styles/avatar.css";
import "../src/styles/stepper.css";
import "../src/styles/glass.css";
import "../src/styles/modal.css";
import "../src/styles/effects.css";
import "./demo.css";
import {
  Avatar, AvatarGroup, Bokeh, Button, Field, GlassCard, Input, Modal, Snowfall, StatusDot, Stepper, Tag, Twinkle,
} from "../src";

function App() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [count, setCount] = useState(4);
  const error = name.length > 20 ? "20자 이하로 입력해 주세요" : undefined;
  return (
    <main className="ds-root demo" data-ds-theme={theme}>
      <Bokeh /><Twinkle /><Snowfall count={40} />
      <div className="demo__inner">
        <h1>design-system</h1>
        <div className="demo__row">
          <Button variant="ghost" size="sm" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
            {theme === "dark" ? "밝은 테마" : "어두운 테마"}
          </Button>
        </div>
        <GlassCard as="section" aria-labelledby="buttons">
          <h2 id="buttons">Button</h2>
          <div className="demo__row">
            <Button>Primary</Button><Button variant="ghost">Ghost</Button><Button variant="subtle">Subtle</Button>
            <Button loading>Loading</Button><Button disabled>Disabled</Button>
          </div>
        </GlassCard>
        <GlassCard as="section" aria-labelledby="form">
          <h2 id="form">Field · Input · Stepper</h2>
          <div style={{ display: "grid", gap: 20 }}>
            <Field label="방 이름" hint="최대 20자" error={error} required>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="크리스마스 정모" />
            </Field>
            <Stepper label="전체 인원" min={2} max={8} value={count} onValueChange={setCount}
              valueText={(v) => `${v}명`} format={(v) => `${v}명`} decrementLabel="인원 줄이기" incrementLabel="인원 늘리기" />
          </div>
        </GlassCard>
        <GlassCard as="section" aria-labelledby="people">
          <h2 id="people">Tag · Avatar · StatusDot</h2>
          <div className="demo__row">
            <Tag>neutral</Tag><Tag variant="accent">방장</Tag><Tag variant="glow">NEW</Tag>
            <AvatarGroup label="참여자" max={3} formatMore={(n) => `외 ${n}명`}>
              <Avatar name="민지" /><Avatar name="준호" /><Avatar name="서연" /><Avatar name="하늘" /><Avatar name="도윤" />
            </AvatarGroup>
            <StatusDot label="지금 3명이 함께 쓰는 중" />
            <StatusDot status="idle" label="쉬는 중" />
          </div>
        </GlassCard>
        <GlassCard as="section" aria-labelledby="modal">
          <h2 id="modal">Modal</h2>
          <Button onClick={() => setOpen(true)}>방 만들기</Button>
          <Modal open={open} onOpenChange={setOpen} title="방 만들기" description="이름과 인원을 정해요" closeLabel="닫기">
            <Field label="방 이름"><Input /></Field>
            <Button fullWidth onClick={() => setOpen(false)}>만들기</Button>
          </Modal>
        </GlassCard>
      </div>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<StrictMode><App /></StrictMode>);
```

- [ ] **Step 3: 브라우저 확인**

Run: `pnpm demo` 후 http://localhost:5173/design-system/ 열기
Expected: 어두운 밤 배경에 유리 카드 4개, 눈·별·빛번짐. 테마 버튼으로 밝은 테마 전환. Tab으로 이동 시 모든 버튼·입력·스테퍼에 포커스 링이 보인다. 스테퍼에서 화살표·Home·End 동작. 모달 열기 → Esc로 닫힘 → 포커스가 "방 만들기" 버튼으로 돌아온다. 브라우저 개발자 도구에서 "동작 줄이기"를 켜면 눈이 사라진다.

Run: `pnpm demo:build`
Expected: `docs-dist/index.html` 생성

- [ ] **Step 4: 커밋**

```bash
git add -A
git commit -m "docs: 컴포넌트 데모 페이지 추가 (테마 전환 포함)"
```

---

### Task 14: ARIA 패턴 점검과 실제 브라우저 접근성 검사

jsdom 테스트는 색 대비, 포커스 이동, `<dialog>` 모달 동작을 실제로 계산하지 못한다. 이 단계에서는 W3C ARIA Authoring Practices Guide(APG) 패턴과 컴포넌트를 대조해 빈틈을 메우고, Playwright 실제 브라우저(Chromium, WebKit)로 데모 페이지를 검사한다.

원칙: **네이티브 요소 먼저, ARIA는 네이티브로 안 될 때만** (`<button>`, `<label>`, `<dialog>`를 쓰고 `role`을 덧씌우지 않는다).

**Files:**
- Create: `ACCESSIBILITY.md`, `playwright.config.ts`, `e2e/a11y.spec.ts`
- Modify: `src/components/Stepper.tsx` (PageUp/PageDown), `tests/stepper.test.tsx`, `package.json` (`scripts.test:e2e`), `tsconfig.json` (`include`에 `e2e`), `.gitignore`

**Interfaces:**
- Consumes: Task 13 데모 페이지 (`pnpm demo`, 경로 `/design-system/`, 테마 버튼 이름 "밝은 테마"/"어두운 테마", 모달 여는 버튼 "방 만들기", 스테퍼 라벨 "전체 인원", 늘리기 버튼 "인원 늘리기", 입력 라벨 "방 이름")
- Produces: `pnpm test:e2e` — Task 16 CI가 실행한다
- Produces: Stepper prop `largeStep?: number` (기본값 `step * 2`)

- [ ] **Step 1: APG 대조표 작성**

`ACCESSIBILITY.md`
```md
# 접근성

기준: WCAG 2.2 AA, WAI-ARIA 1.2, [ARIA Authoring Practices Guide](https://www.w3.org/WAI/ARIA/apg/)

원칙: 네이티브 HTML 요소를 먼저 쓰고, 네이티브로 표현할 수 없는 의미만 ARIA로 더한다.

| 컴포넌트 | APG 패턴 | 요소·역할 | 키보드 | ARIA 상태·속성 |
| --- | --- | --- | --- | --- |
| Button | Button | 네이티브 `<button type="button">` | Enter, Space | 로딩 중 `aria-busy="true"` + `disabled` |
| IconButton | Button | 네이티브 `<button>` | Enter, Space | `aria-label` 필수(타입으로 강제), 아이콘 `aria-hidden` |
| Field + Input | — (WCAG 1.3.1, 3.3.1, 3.3.2) | `<label for>` + `<input>` | 기본 | `aria-describedby`(hint·error), `aria-invalid`, 오류 `role="alert"`, `required` |
| Stepper | Spinbutton | `role="spinbutton"` | ↑ → 증가, ↓ ← 감소, PageUp/PageDown 큰 단위, Home 최소, End 최대 | `aria-valuenow/min/max`, `aria-valuetext`, `aria-labelledby`, `aria-disabled`. ± 버튼은 `tabindex="-1"`(APG 권장), 변경값 `aria-live="polite"` |
| Modal | Dialog (Modal) | 네이티브 `<dialog>` + `showModal()` (바깥은 브라우저가 inert 처리) | Esc 닫기, Tab이 대화상자 안에서만 순환 | `aria-labelledby`(제목), `aria-describedby`(설명), 닫힐 때 여는 버튼으로 포커스 복원 |
| Avatar | — | `<img alt>` 또는 `role="img"` + `aria-label` | — | 이니셜은 `aria-hidden` |
| AvatarGroup | — | `role="group"` + `aria-label` | — | `+N`은 `role="img"` + `aria-label` |
| StatusDot | — (WCAG 1.4.1) | 텍스트 라벨 필수 | — | 점은 `aria-hidden`, 색만으로 상태를 전달하지 않음 |
| Tag | — | `<span>` 텍스트 | — | — |
| Bokeh, Twinkle, Snowfall | — (WCAG 2.3.3) | 장식 | — | `aria-hidden="true"`, `prefers-reduced-motion`에서 정지 |

## 자동 검사

- 단위 테스트: axe-core (jsdom, 색 대비 제외)
- 토큰 대비: `tests/tokens.test.ts` (AA 4.5:1, 포커스 3:1)
- 실제 브라우저: `pnpm test:e2e` — Chromium·WebKit에서 axe(색 대비 포함, 두 테마), 키보드 조작, 모달 포커스 가두기·복원, 동작 줄이기

## 직접 확인 (릴리스 전)

- macOS VoiceOver + Safari: Stepper 값 읽기, Modal 제목·설명 읽기, 오류 메시지 즉시 읽기
- 200% 확대에서 가로 스크롤 없음
```

- [ ] **Step 2: Stepper PageUp/PageDown 실패 테스트 추가**

`tests/stepper.test.tsx`에 추가
```tsx
test("PageUp/PageDown move by largeStep (default step * 2)", async () => {
  render(<Stepper label="인원" min={0} max={20} defaultValue={10} />);
  const sb = screen.getByRole("spinbutton");
  sb.focus();
  await userEvent.keyboard("{PageUp}");
  expect(sb).toHaveAttribute("aria-valuenow", "12");
  await userEvent.keyboard("{PageDown}{PageDown}");
  expect(sb).toHaveAttribute("aria-valuenow", "8");
});

test("largeStep is configurable", async () => {
  render(<Stepper label="인원" min={0} max={100} defaultValue={50} largeStep={10} />);
  const sb = screen.getByRole("spinbutton");
  sb.focus();
  await userEvent.keyboard("{PageUp}");
  expect(sb).toHaveAttribute("aria-valuenow", "60");
});
```

Run: `pnpm test tests/stepper.test.tsx`
Expected: FAIL — 값이 바뀌지 않음

- [ ] **Step 3: Stepper 구현 수정**

`src/components/Stepper.tsx`
- `StepperProps`에 `largeStep?: number;` 추가
- 구조 분해에서 `step = 1,` 다음에 `largeStep = step * 2,` 추가
- `onKeyDown`의 `map`에 한 줄 추가:
```tsx
      PageUp: current + largeStep, PageDown: current - largeStep,
```

Run: `pnpm test && pnpm typecheck`
Expected: PASS

- [ ] **Step 4: Playwright 설치와 설정**

```bash
pnpm add -D @playwright/test @axe-core/playwright
pnpm exec playwright install chromium webkit
```

`playwright.config.ts`
```ts
import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "e2e",
  use: { baseURL: "http://localhost:4173/design-system/" },
  webServer: {
    command: "pnpm demo --port 4173 --strictPort",
    url: "http://localhost:4173/design-system/",
    reuseExistingServer: !process.env.CI,
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
  ],
});
```

- `package.json` scripts에 추가: `"test:e2e": "playwright test"`
- `.gitignore`에 추가: `test-results`, `playwright-report`
- `tsconfig.json` `include`에 `"e2e"` 추가. `vitest.config.ts`의 `include`가 `tests/**`만 보므로 e2e는 vitest에서 실행되지 않는다.

- [ ] **Step 5: 실제 브라우저 검사 작성**

`e2e/a11y.spec.ts`
```ts
import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const axe = (page: Page) =>
  new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).exclude(".ds-fx");

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" }); // 애니메이션이 대비 계산을 흔들지 않게
  await page.goto("./");
});

for (const theme of ["dark", "light"] as const) {
  test(`${theme} theme has no axe violations (incl. color contrast)`, async ({ page }) => {
    if (theme === "light") await page.getByRole("button", { name: "밝은 테마" }).click();
    const { violations } = await axe(page).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
  });
}

test("focus ring is visible on keyboard focus", async ({ page }) => {
  await page.keyboard.press("Tab");
  const shadow = await page.evaluate(() => getComputedStyle(document.activeElement!).boxShadow);
  expect(shadow).not.toBe("none");
});

test("stepper works with the keyboard only", async ({ page }) => {
  const sb = page.getByRole("spinbutton", { name: "전체 인원" });
  await sb.focus();
  await page.keyboard.press("ArrowUp");
  await expect(sb).toHaveAttribute("aria-valuenow", "5");
  await page.keyboard.press("End");
  await expect(sb).toHaveAttribute("aria-valuenow", "8");
  await expect(page.getByRole("button", { name: "인원 늘리기" })).toBeDisabled();
});

test("modal traps focus, closes with Escape and restores focus", async ({ page }) => {
  const opener = page.getByRole("button", { name: "방 만들기" });
  await opener.click();
  const dialog = page.getByRole("dialog", { name: "방 만들기" });
  await expect(dialog).toBeVisible();
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press("Tab");
    const inside = await page.evaluate(() => document.activeElement?.closest("dialog") != null);
    expect(inside).toBe(true);
  }
  const { violations } = await axe(page).include("dialog").analyze();
  expect(violations).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
});

test("error message is announced and linked", async ({ page }) => {
  const input = page.getByRole("textbox", { name: "방 이름" });
  await input.fill("가".repeat(21));
  await expect(page.getByRole("alert")).toHaveText("20자 이하로 입력해 주세요");
  await expect(input).toHaveAttribute("aria-invalid", "true");
  await expect(input).toHaveAccessibleDescription(/20자 이하로 입력해 주세요/);
});

test("snow is hidden when reduced motion is requested", async ({ page }) => {
  await expect(page.locator(".ds-snow")).toBeHidden();
});
```

- [ ] **Step 6: 실행**

Run: `pnpm test:e2e`
Expected: chromium·webkit 각 7개 PASS.
색 대비 위반이 나오면 대부분 유리 카드 위 `--ds-color-fg-subtle` 글자다. 기준을 낮추거나 검사를 끄지 말고, 해당 토큰을 밝게(어두운 테마) 또는 어둡게(밝은 테마) 조정한 뒤 `pnpm test`(토큰 대비 테스트)와 함께 다시 실행한다.

- [ ] **Step 7: 커밋**

```bash
git add -A
git commit -m "test: ARIA APG 대조표와 실제 브라우저 접근성 검사 추가"
```

---

### Task 15: README, SECURITY, changesets

**Files:**
- Create: `README.md`, `SECURITY.md`, `.changeset/config.json`, `.changeset/initial-release.md`

- [ ] **Step 1: changesets 초기화**

Run: `pnpm changeset init`
그 다음 `.changeset/config.json`을 아래로 맞춘다.
```json
{
  "$schema": "https://unpkg.com/@changesets/config/schema.json",
  "changelog": "@changesets/cli/changelog",
  "commit": false,
  "access": "public",
  "baseBranch": "main",
  "updateInternalDependencies": "patch",
  "ignore": []
}
```

`.changeset/initial-release.md`
```md
---
"@black-peach-cake/design-system": minor
---

첫 공개: 토큰(어두운·밝은 테마), Button, IconButton, Field, Input, Tag, StatusDot, Avatar, AvatarGroup, Stepper, GlassCard, Modal, Bokeh, Twinkle, Snowfall
```

- [ ] **Step 2: README.md 작성**

````md
# @black-peach-cake/design-system

밤하늘과 전구 불빛에서 가져온 React 디자인 시스템. 유리 표면, 접근성을 갖춘 폼 컨트롤, 배경 효과를 제공합니다.

- 런타임 의존성 0개 · React 19 · SSR(Next.js App Router) 지원
- CSS 변수로 테마를 덮어쓸 수 있음 · 어두운/밝은 테마 내장
- WCAG AA 대비, 키보드 조작, 화면 낭독기 지원

데모: https://ahnrian.github.io/design-system/

## 설치

```bash
pnpm add @black-peach-cake/design-system
```

```tsx
import "@black-peach-cake/design-system/styles.css";
import { Button, Field, Input, Stepper } from "@black-peach-cake/design-system";

<div className="ds-root">
  <Field label="방 이름" hint="최대 20자"><Input maxLength={20} /></Field>
  <Stepper label="전체 인원" min={2} max={8} defaultValue={4} />
  <Button>만들기</Button>
</div>
```

글꼴(Noto Sans KR, Nanum Pen Script, Cormorant Garamond)은 포함하지 않습니다. 필요하면 직접 불러오거나 `--ds-font-*` 변수를 바꾸세요.

## 테마

```html
<html data-ds-theme="light">
```

```css
:root {
  --ds-color-accent: #1f5f8b;
  --ds-color-accent-strong: #174a6c;
  --ds-radius-xl: 12px;
}
```

토큰만 쓰려면 `@black-peach-cake/design-system/tokens.css`를 불러오세요.

## 컴포넌트

| 컴포넌트 | 설명 |
| --- | --- |
| `Button`, `IconButton` | `variant` primary·ghost·subtle, `size` sm·md·lg, `loading`. IconButton은 `aria-label` 필수 |
| `Field`, `Input` | label·hint·error를 `aria-describedby`/`aria-invalid`로 자동 연결 |
| `Stepper` | `role="spinbutton"`, 화살표·Home·End, 경계 비활성, 값 변경 안내 |
| `Tag`, `StatusDot` | 상태 표시. StatusDot은 글자 라벨 필수 |
| `Avatar`, `AvatarGroup` | 이미지 실패·안전하지 않은 URL이면 이니셜, `+N` 표시 |
| `GlassCard` | blur 미지원·투명도 줄이기 설정에서는 불투명 배경 |
| `Modal` | 네이티브 `<dialog>`, Esc·배경 클릭 닫기, 포커스 복원 |
| `Bokeh`, `Twinkle`, `Snowfall` | 장식용(`aria-hidden`), `seed`로 SSR과 같은 위치, 동작 줄이기 시 정지 |

화면 낭독기 문구는 영어가 기본입니다. `decrementLabel`, `incrementLabel`, `closeLabel`, `formatMore`, `valueText`로 바꾸세요.

## 접근성

- 모든 컴포넌트는 axe-core 검사를 통과하도록 테스트합니다.
- 토큰의 글자색 대비는 테스트로 WCAG AA(4.5:1)를 보장합니다. 색을 덮어쓸 때는 대비를 직접 확인하세요.
- 애니메이션은 `prefers-reduced-motion`, 유리 효과는 `prefers-reduced-transparency`를 따릅니다.
- 컴포넌트별 ARIA 패턴과 키보드 조작은 [ACCESSIBILITY.md](./ACCESSIBILITY.md)에 있습니다. Chromium·WebKit 실제 브라우저에서 axe 검사(색 대비 포함)를 CI로 돌립니다.

## 보안

- 라이브러리는 HTML 문자열을 DOM에 넣지 않습니다(`dangerouslySetInnerHTML` 미사용, 린트로 금지).
- `Avatar`의 `src`는 http(s), blob, 상대 경로, 래스터 `data:image`만 허용합니다.
- `Input`의 `maxLength`·`pattern` 같은 클라이언트 검증은 편의 기능입니다. 서버 검증을 대신하지 않습니다.
- 모든 버전은 GitHub Actions에서 provenance 서명과 함께 배포됩니다. `npm audit signatures`로 확인할 수 있습니다.

취약점 제보는 [SECURITY.md](./SECURITY.md)를 보세요.

## 버전 정책

[Semantic Versioning](https://semver.org/)을 따릅니다. 0.x 동안 깨지는 변경은 minor 버전에서 일어나며 [CHANGELOG](./CHANGELOG.md)에 적습니다.

## 라이선스

MIT
````

- [ ] **Step 3: SECURITY.md 작성**

```md
# 보안 정책

## 지원 버전

가장 최신 minor 버전만 보안 패치를 받습니다.

## 취약점 제보

공개 이슈로 올리지 말고 GitHub의 **Security → Report a vulnerability**(비공개 제보)를 이용해 주세요.
7일 안에 답하고, 확인된 취약점은 패치 버전으로 배포한 뒤 GitHub Security Advisory로 공개합니다.

## 공급망

- 런타임 의존성이 없습니다.
- 배포는 GitHub Actions에서만 이루어지며 npm provenance로 출처가 서명됩니다.
- 개발 의존성과 GitHub Actions는 Dependabot이 점검합니다.
```

- [ ] **Step 4: 확인과 커밋**

Run: `pnpm changeset status`
Expected: `@black-peach-cake/design-system` minor 1건

```bash
git add -A
git commit -m "docs: README, SECURITY, changesets 초기 설정"
```

---

### Task 16: CI, 데모 배포, Dependabot

**Files:**
- Create: `.github/workflows/ci.yml`, `.github/workflows/pages.yml`, `.github/dependabot.yml`

- [ ] **Step 1: CI 워크플로**

`.github/workflows/ci.yml`
```yaml
name: CI
on:
  pull_request:
  push:
    branches: [main]
permissions:
  contents: read
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: pnpm }
      - run: pnpm install --frozen-lockfile
      - run: pnpm lint
      - run: pnpm typecheck
      - run: pnpm test
      - run: pnpm build
      - run: pnpm smoke
      - run: pnpm check:package
      - run: pnpm audit --prod --audit-level=high
  e2e:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: pnpm }
      - run: pnpm install --frozen-lockfile
      - run: pnpm exec playwright install --with-deps chromium webkit
      - run: pnpm test:e2e
      - if: failure()
        uses: actions/upload-artifact@v4
        with: { name: playwright-report, path: playwright-report }
```

- [ ] **Step 2: 데모 배포 워크플로**

`.github/workflows/pages.yml`
```yaml
name: Demo
on:
  push:
    branches: [main]
permissions:
  contents: read
  pages: write
  id-token: write
concurrency: { group: pages, cancel-in-progress: true }
jobs:
  deploy:
    runs-on: ubuntu-latest
    environment: { name: github-pages, url: "${{ steps.deploy.outputs.page_url }}" }
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: pnpm }
      - run: pnpm install --frozen-lockfile
      - run: pnpm demo:build
      - uses: actions/upload-pages-artifact@v3
        with: { path: docs-dist }
      - id: deploy
        uses: actions/deploy-pages@v4
```

- [ ] **Step 3: Dependabot**

`.github/dependabot.yml`
```yaml
version: 2
updates:
  - package-ecosystem: npm
    directory: /
    schedule: { interval: weekly }
    groups:
      dev-dependencies:
        dependency-type: development
        update-types: [minor, patch]
    open-pull-requests-limit: 10
  - package-ecosystem: github-actions
    directory: /
    schedule: { interval: weekly }
```

런타임 의존성이 0개이므로 Dependabot PR은 대부분 개발 도구 업데이트다. 배포되는 코드에 영향이 없으면 changeset 없이 머지한다. `peerDependencies` 범위를 바꾸는 경우에만 changeset을 추가한다.

- [ ] **Step 4: Actions 버전을 SHA로 고정**

Run: `npx -y pin-github-action .github/workflows/ci.yml .github/workflows/pages.yml`
Expected: `uses: actions/checkout@<40자 SHA> # v4` 형태로 바뀐다. (Dependabot이 이후 SHA와 주석을 함께 올려 준다.)

- [ ] **Step 5: 커밋**

```bash
git add -A
git commit -m "ci: 검사(단위·실제 브라우저)·데모 배포 워크플로와 Dependabot 설정"
```

---

## 후속 (별도 계획)

- npm 배포: changesets 릴리스 워크플로, provenance 서명, 첫 배포 후 Trusted Publishing 전환, 토큰 삭제

- nacho `apps/web`에서 `@black-peach-cake/design-system`을 설치해 방 만들기 화면(Field, Input, Stepper, Button, GlassCard, Modal)부터 적용한다. nacho 레포의 별도 이슈·브랜치로 진행한다.
