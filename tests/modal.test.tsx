import { useState } from "react";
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

test("clicking the backdrop (the dialog element itself) closes", async () => {
  const onOpenChange = vi.fn();
  render(<Demo onOpenChange={onOpenChange} />);
  await userEvent.click(screen.getByRole("button", { name: "열기" }));
  fireEvent.click(screen.getByRole("dialog"));
  expect(onOpenChange).toHaveBeenCalledWith(false);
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
