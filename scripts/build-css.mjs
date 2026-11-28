import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

// 컴포넌트를 추가할 때 이 배열에 CSS 파일명을 추가한다. 순서 = 적용 순서.
export const ORDER = ["tokens", "base", "button", "field", "tag", "avatar", "stepper", "glass", "modal", "effects"];

const read = (name) => readFileSync(new URL(`../src/styles/${name}.css`, import.meta.url), "utf8");
mkdirSync(new URL("../dist/", import.meta.url), { recursive: true });
writeFileSync(new URL("../dist/tokens.css", import.meta.url), read("tokens"));
writeFileSync(
  new URL("../dist/styles.css", import.meta.url),
  ORDER.map((n) => `/* ${n}.css */\n${read(n)}`).join("\n"),
);
console.log(`styles.css <- ${ORDER.join(", ")}`);
