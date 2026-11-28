import { createRef } from "react";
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

test("image avatar retries when src changes after an error", () => {
  const { container, rerender } = render(<Avatar name="Min Ji" src="https://example.com/404.png" />);
  fireEvent.error(container.querySelector("img")!);
  expect(container.querySelector("img")).toBeNull();
  rerender(<Avatar name="Min Ji" src="https://example.com/ok.png" />);
  expect(container.querySelector("img")).toHaveAttribute("src", "https://example.com/ok.png");
});

test("data:image/svg+xml src falls back to initials, no <img>", () => {
  const { container } = render(<Avatar name="민지" src="data:image/svg+xml,<svg onload=alert(1)>" />);
  expect(container.querySelector("img")).toBeNull();
  expect(screen.getByRole("img", { name: "민지" })).toHaveTextContent("민");
});

test("empty name renders a decorative fallback, not role=img", () => {
  const { container } = render(<Avatar name="   " />);
  expect(screen.queryByRole("img")).toBeNull();
  expect(container.firstElementChild!.querySelector('[aria-hidden="true"]')).not.toBeNull();
});

test("AvatarGroup size applies to children without their own size", () => {
  render(
    <AvatarGroup label="g" size="lg">
      <Avatar name="가" />
      <Avatar name="나" size="sm" />
    </AvatarGroup>,
  );
  const [a, b] = screen.getAllByRole("img");
  expect(a).toHaveClass("ds-avatar--lg");
  expect(b).toHaveClass("ds-avatar--sm");
  expect(b).not.toHaveClass("ds-avatar--lg");
});

test("AvatarGroup passes HTML attributes and ref to the div", () => {
  const ref = createRef<HTMLDivElement>();
  render(
    <AvatarGroup ref={ref} label="참여자" id="grp" data-testid="grp" className="extra">
      <Avatar name="가" />
    </AvatarGroup>,
  );
  const group = screen.getByRole("group", { name: "참여자" });
  expect(group).toHaveAttribute("id", "grp");
  expect(group).toHaveAttribute("data-testid", "grp");
  expect(group).toHaveClass("ds-avatar-group", "extra");
  expect(ref.current).toBe(group);
});

test("image that already failed before hydration (complete, naturalWidth 0) falls back to initials", () => {
  const proto = HTMLImageElement.prototype;
  const complete = Object.getOwnPropertyDescriptor(proto, "complete");
  const naturalWidth = Object.getOwnPropertyDescriptor(proto, "naturalWidth");
  Object.defineProperty(proto, "complete", { configurable: true, get: () => true });
  Object.defineProperty(proto, "naturalWidth", { configurable: true, get: () => 0 });
  try {
    const { container } = render(<Avatar name="Min Ji" src="https://example.com/broken.png" />);
    expect(container.querySelector("img")).toBeNull();
    expect(screen.getByRole("img", { name: "Min Ji" })).toHaveTextContent("MJ");
  } finally {
    if (complete) Object.defineProperty(proto, "complete", complete);
    else delete (proto as unknown as Record<string, unknown>).complete;
    if (naturalWidth) Object.defineProperty(proto, "naturalWidth", naturalWidth);
    else delete (proto as unknown as Record<string, unknown>).naturalWidth;
  }
});

test("AvatarGroup treats a negative max as 0", () => {
  render(
    <AvatarGroup label="참여자" max={-1}>
      <Avatar name="가" /><Avatar name="나" /><Avatar name="다" />
    </AvatarGroup>,
  );
  expect(screen.getAllByRole("img")).toHaveLength(1);
  expect(screen.getByRole("img", { name: "3 more" })).toHaveTextContent("+3");
});
