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
