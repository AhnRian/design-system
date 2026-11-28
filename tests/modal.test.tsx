import { createRef, useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Button, Modal } from "../src";
import { expectNoA11yViolations } from "./axe";

function Demo({ onOpenChange }: { onOpenChange?: (o: boolean) => void }) {
  const [open, setOpen] = useState(false);
  const change = (o: boolean) => { setOpen(o); onOpenChange?.(o); };
  return (
    <>
      <Button onClick={() => setOpen(true)}>열기</Button>
      <Modal open={open} onOpenChange={change} title="방 만들기" description="이름과 인원을 정해요">
        <p>본문</p>
        <input aria-label="이름" />
      </Modal>
    </>
  );
}

test("opens a labelled dialog", async () => {
  render(<Demo />);
  await userEvent.click(screen.getByRole("button", { name: "열기" }));
  const dialog = screen.getByRole("dialog", { name: "방 만들기" });
  expect(dialog).toHaveAttribute("open");
  expect(dialog).toHaveAccessibleDescription("이름과 인원을 정해요");
});

test("close button closes and restores focus to the opener", async () => {
  render(<Demo />);
  const opener = screen.getByRole("button", { name: "열기" });
  await userEvent.click(opener);
  await userEvent.click(screen.getByRole("button", { name: "Close" }));
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(opener).toHaveFocus();
});

test("Escape (cancel event) asks to close", async () => {
  const onOpenChange = vi.fn();
  render(<Demo onOpenChange={onOpenChange} />);
  await userEvent.click(screen.getByRole("button", { name: "열기" }));
  fireEvent(screen.getByRole("dialog"), new Event("cancel", { cancelable: true }));
  expect(onOpenChange).toHaveBeenCalledWith(false);
});

// jsdom은 레이아웃이 없어 rect가 모두 0이다. 패널을 화면 가운데(100..300)에 있다고 가정한다.
function mockPanelRect(dialog: HTMLElement) {
  const panel = dialog.querySelector<HTMLElement>(".ds-modal__panel")!;
  panel.getBoundingClientRect = () =>
    ({ left: 100, top: 100, right: 300, bottom: 300, width: 200, height: 200, x: 100, y: 100, toJSON: () => ({}) }) as DOMRect;
}

test("pressing and releasing on the backdrop (outside the panel) closes", async () => {
  const onOpenChange = vi.fn();
  render(<Demo onOpenChange={onOpenChange} />);
  await userEvent.click(screen.getByRole("button", { name: "열기" }));
  const dialog = screen.getByRole("dialog");
  mockPanelRect(dialog);
  fireEvent.pointerDown(dialog, { clientX: 10, clientY: 10 });
  fireEvent.click(dialog, { clientX: 10, clientY: 10 });
  expect(onOpenChange).toHaveBeenCalledWith(false);
});

test("drag-select that starts in an input and ends on the backdrop does not close", async () => {
  const onOpenChange = vi.fn();
  render(<Demo onOpenChange={onOpenChange} />);
  await userEvent.click(screen.getByRole("button", { name: "열기" }));
  const dialog = screen.getByRole("dialog");
  mockPanelRect(dialog);
  fireEvent.pointerDown(screen.getByRole("textbox"), { clientX: 150, clientY: 150 });
  fireEvent.click(dialog, { clientX: 10, clientY: 10 });
  expect(onOpenChange).not.toHaveBeenCalled();
  expect(dialog).toHaveAttribute("open");
});

test("a click on the dialog element inside the panel area (e.g. its scrollbar) does not close", async () => {
  const onOpenChange = vi.fn();
  render(<Demo onOpenChange={onOpenChange} />);
  await userEvent.click(screen.getByRole("button", { name: "열기" }));
  const dialog = screen.getByRole("dialog");
  mockPanelRect(dialog);
  fireEvent.pointerDown(dialog, { clientX: 299, clientY: 150 });
  fireEvent.click(dialog, { clientX: 299, clientY: 150 });
  expect(onOpenChange).not.toHaveBeenCalled();
});

test("unmounting while open restores focus to the opener", async () => {
  function Host() {
    const [mounted, setMounted] = useState(true);
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>열기</Button>
        {mounted && (
          <Modal open={open} onOpenChange={setOpen} title="t">
            <Button onClick={() => setMounted(false)}>없애기</Button>
          </Modal>
        )}
      </>
    );
  }
  render(<Host />);
  const opener = screen.getByRole("button", { name: "열기" });
  await userEvent.click(opener);
  await userEvent.click(screen.getByRole("button", { name: "없애기" }));
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(opener).toHaveFocus();
});

test("clicking inside content does not close", async () => {
  const onOpenChange = vi.fn();
  render(<Demo onOpenChange={onOpenChange} />);
  await userEvent.click(screen.getByRole("button", { name: "열기" }));
  await userEvent.click(screen.getByText("본문"));
  expect(onOpenChange).not.toHaveBeenCalled();
});

test("no axe violations when open", async () => {
  const { container } = render(<Demo />);
  await userEvent.click(screen.getByRole("button", { name: "열기" }));
  await expectNoA11yViolations(container);
});

test("Modal passes HTML attributes and ref to the <dialog> and composes onClick/onPointerDown", async () => {
  const ref = createRef<HTMLDialogElement>();
  const onClick = vi.fn();
  const onPointerDown = vi.fn();
  const onOpenChange = vi.fn();
  render(
    <Modal ref={ref} open onOpenChange={onOpenChange} title="t" id="dlg" data-testid="dlg" onClick={onClick} onPointerDown={onPointerDown} />,
  );
  const dialog = screen.getByRole("dialog");
  expect(ref.current).toBe(dialog);
  expect(dialog).toHaveAttribute("id", "dlg");
  expect(dialog).toHaveAttribute("data-testid", "dlg");
  expect(dialog).toHaveAttribute("aria-labelledby");
  mockPanelRect(dialog);
  fireEvent.pointerDown(dialog, { clientX: 10, clientY: 10 });
  fireEvent.click(dialog, { clientX: 10, clientY: 10 });
  expect(onPointerDown).toHaveBeenCalledTimes(1);
  expect(onClick).toHaveBeenCalledTimes(1);
  expect(onOpenChange).toHaveBeenCalledWith(false);
});
