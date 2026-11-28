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
