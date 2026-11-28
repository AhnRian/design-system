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
  "HTTPS://EXAMPLE.COM/a.png",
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
  "   ",
  "//evil.com/x.png",
  "/\\evil.com",
  "\x01javascript:alert(1)",
  "data:image/svg+xml;base64,AAAA",
  "a.png",
])("rejects %j", (url) => {
  expect(safeUrl(url)).toBeUndefined();
});

test("undefined stays undefined", () => {
  expect(safeUrl(undefined)).toBeUndefined();
});

test("trims surrounding whitespace", () => {
  expect(safeUrl("  https://example.com/a.png ")).toBe("https://example.com/a.png");
});
