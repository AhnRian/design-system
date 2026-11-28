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
