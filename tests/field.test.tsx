import { createRef } from "react";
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
  const { container } = render(<Field label="방 이름" required><Input /></Field>);
  expect(screen.getByRole("textbox", { name: "방 이름" })).toBeRequired();
  expect(container.querySelector(".ds-field__required")).toHaveAttribute("aria-hidden", "true");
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

test("Field id prop sets the input id", () => {
  render(<Field label="이름" id="custom"><Input /></Field>);
  expect(screen.getByLabelText("이름")).toHaveAttribute("id", "custom");
});

test("inside a Field, the Input id cannot disconnect the label", () => {
  render(<Field label="이름" id="custom"><Input id="ignored" /></Field>);
  expect(screen.getByLabelText("이름")).toHaveAttribute("id", "custom");
});

test("outside a Field, Input uses its own id", () => {
  render(<Input id="solo" aria-label="검색" />);
  expect(screen.getByRole("textbox", { name: "검색" })).toHaveAttribute("id", "solo");
});

test("user aria-invalid={false} overrides the error state", () => {
  render(<Field label="이름" error="오류"><Input aria-invalid={false} /></Field>);
  expect(screen.getByLabelText("이름")).toHaveAttribute("aria-invalid", "false");
});

test("user required={false} overrides Field required", () => {
  render(<Field label="이름" required><Input required={false} /></Field>);
  expect(screen.getByLabelText(/이름/)).not.toBeRequired();
});

test("no hint and no error means no aria-describedby and no aria-invalid", () => {
  render(<Field label="이름"><Input /></Field>);
  const input = screen.getByLabelText("이름");
  expect(input).not.toHaveAttribute("aria-describedby");
  expect(input).not.toHaveAttribute("aria-invalid");
});

test("Input forwards ref to the input element", () => {
  const ref = createRef<HTMLInputElement>();
  render(<Field label="이름"><Input ref={ref} /></Field>);
  expect(ref.current).toBeInstanceOf(HTMLInputElement);
});

test("className is passed through on Input and Field", () => {
  const { container } = render(<Field label="이름" className="field-x"><Input className="input-x" /></Field>);
  expect(container.querySelector(".ds-field")).toHaveClass("field-x");
  expect(screen.getByLabelText("이름")).toHaveClass("ds-input", "input-x");
});

test("Field passes HTML attributes and ref to the root div; id stays the control id", () => {
  const ref = createRef<HTMLDivElement>();
  const { container } = render(
    <Field ref={ref} label="이름" id="ctl" data-testid="fld" title="t"><Input /></Field>,
  );
  const root = container.querySelector(".ds-field")!;
  expect(ref.current).toBe(root);
  expect(root).toHaveAttribute("data-testid", "fld");
  expect(root).toHaveAttribute("title", "t");
  expect(root).not.toHaveAttribute("id");
  expect(screen.getByLabelText("이름")).toHaveAttribute("id", "ctl");
});
