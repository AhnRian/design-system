import { createRef, useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Stepper } from "../src";
import { expectNoA11yViolations } from "./axe";

const setup = (props: Partial<Parameters<typeof Stepper>[0]> = {}) =>
  render(<Stepper label="전체 인원" min={2} max={8} defaultValue={4} {...props} />);

test("exposes a spinbutton with range values", () => {
  setup();
  const sb = screen.getByRole("spinbutton", { name: "전체 인원" });
  expect(sb).toHaveAttribute("aria-valuemin", "2");
  expect(sb).toHaveAttribute("aria-valuemax", "8");
  expect(sb).toHaveAttribute("aria-valuenow", "4");
});

test("buttons change the value and call onValueChange", async () => {
  const onValueChange = vi.fn();
  setup({ onValueChange });
  await userEvent.click(screen.getByRole("button", { name: "Increase" }));
  expect(screen.getByRole("spinbutton")).toHaveAttribute("aria-valuenow", "5");
  expect(onValueChange).toHaveBeenLastCalledWith(5);
  await userEvent.click(screen.getByRole("button", { name: "Decrease" }));
  expect(screen.getByRole("spinbutton")).toHaveAttribute("aria-valuenow", "4");
});

test("keyboard: arrows, Home, End", async () => {
  setup();
  const sb = screen.getByRole("spinbutton");
  sb.focus();
  await userEvent.keyboard("{ArrowUp}{ArrowRight}");
  expect(sb).toHaveAttribute("aria-valuenow", "6");
  await userEvent.keyboard("{ArrowDown}");
  expect(sb).toHaveAttribute("aria-valuenow", "5");
  await userEvent.keyboard("{End}");
  expect(sb).toHaveAttribute("aria-valuenow", "8");
  await userEvent.keyboard("{Home}");
  expect(sb).toHaveAttribute("aria-valuenow", "2");
});

test("clamps at bounds and disables the matching button", async () => {
  setup({ defaultValue: 8 });
  expect(screen.getByRole("button", { name: "Increase" })).toBeDisabled();
  screen.getByRole("spinbutton").focus();
  await userEvent.keyboard("{ArrowUp}");
  expect(screen.getByRole("spinbutton")).toHaveAttribute("aria-valuenow", "8");
});

test("controlled mode follows the value prop", async () => {
  function Controlled() {
    const [n, setN] = useState(3);
    return <><Stepper label="인원" min={2} max={8} value={n} onValueChange={setN} /><output>{n}</output></>;
  }
  render(<Controlled />);
  await userEvent.click(screen.getByRole("button", { name: "Increase" }));
  expect(screen.getByRole("status")).toHaveTextContent("4");
});

test("labels and value text are overridable (i18n)", () => {
  setup({ decrementLabel: "줄이기", incrementLabel: "늘리기", valueText: (v) => `${v}명` });
  expect(screen.getByRole("button", { name: "줄이기" })).toBeInTheDocument();
  expect(screen.getByRole("spinbutton")).toHaveAttribute("aria-valuetext", "4명");
});

test("no axe violations", async () => {
  const { container } = setup();
  await expectNoA11yViolations(container);
});

test("PageUp/PageDown move by largeStep (default step * 2)", async () => {
  render(<Stepper label="인원" min={0} max={20} defaultValue={10} />);
  const sb = screen.getByRole("spinbutton");
  sb.focus();
  await userEvent.keyboard("{PageUp}");
  expect(sb).toHaveAttribute("aria-valuenow", "12");
  await userEvent.keyboard("{PageDown}{PageDown}");
  expect(sb).toHaveAttribute("aria-valuenow", "8");
});

test("largeStep is configurable", async () => {
  render(<Stepper label="인원" min={0} max={100} defaultValue={50} largeStep={10} />);
  const sb = screen.getByRole("spinbutton");
  sb.focus();
  await userEvent.keyboard("{PageUp}");
  expect(sb).toHaveAttribute("aria-valuenow", "60");
});

test("out-of-range defaultValue is shown clamped to max", async () => {
  setup({ defaultValue: 20 });
  const sb = screen.getByRole("spinbutton");
  expect(sb).toHaveAttribute("aria-valuenow", "8");
  expect(sb).toHaveTextContent("8");
  expect(screen.getByRole("button", { name: "Increase" })).toBeDisabled();
  await userEvent.click(screen.getByRole("button", { name: "Decrease" }));
  expect(sb).toHaveAttribute("aria-valuenow", "7");
});

test("controlled value below min is shown as min", () => {
  render(<Stepper label="인원" min={2} max={8} value={0} valueText={(v) => `${v}명`} />);
  const sb = screen.getByRole("spinbutton");
  expect(sb).toHaveAttribute("aria-valuenow", "2");
  expect(sb).toHaveAttribute("aria-valuetext", "2명");
  expect(screen.getByRole("button", { name: "Decrease" })).toBeDisabled();
});

test("disabled stepper ignores keys and disables both buttons", async () => {
  const onValueChange = vi.fn();
  setup({ disabled: true, onValueChange });
  const sb = screen.getByRole("spinbutton");
  sb.focus();
  await userEvent.keyboard("{ArrowUp}");
  expect(sb).toHaveAttribute("aria-valuenow", "4");
  expect(onValueChange).not.toHaveBeenCalled();
  expect(screen.getByRole("button", { name: "Increase" })).toBeDisabled();
  expect(screen.getByRole("button", { name: "Decrease" })).toBeDisabled();
});

test("Stepper passes HTML attributes and ref to the root div", () => {
  const ref = createRef<HTMLDivElement>();
  const { container } = render(<Stepper ref={ref} label="인원" min={0} max={3} id="stp" data-testid="stp" className="x" />);
  const root = container.firstElementChild!;
  expect(ref.current).toBe(root);
  expect(root).toHaveAttribute("id", "stp");
  expect(root).toHaveAttribute("data-testid", "stp");
  expect(root).toHaveClass("ds-stepper", "x");
});
