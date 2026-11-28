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
for (const cls of [".ds-btn", ".ds-input", ".ds-modal", ".ds-twinkle__star", "--ds-color-bg"]) {
  if (!css.includes(cls)) throw new Error(`styles.css missing ${cls}`);
}
console.log("smoke ok");
