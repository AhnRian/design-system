import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const dir = join(import.meta.dirname, "../src/styles");
const files = readdirSync(dir).filter((f) => f.endsWith(".css"));

// box-shadow 링은 강제 색상 모드(Windows 고대비)에서 지워진다. 투명 outline을 남겨야
// 브라우저가 시스템 색으로 그려 포커스가 보인다(WCAG 2.4.7).
test.each(files)("%s never removes the outline (forced-colors focus)", (file) => {
  const css = readFileSync(join(dir, file), "utf8");
  expect(css).not.toMatch(/outline\s*:\s*(none|0)\b/);
});
