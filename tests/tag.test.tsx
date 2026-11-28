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
