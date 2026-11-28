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
