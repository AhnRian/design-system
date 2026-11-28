import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button, Field, Input, Modal } from "../src";

function ModalDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>방 만들기</Button>
      <Modal open={open} onOpenChange={setOpen} title="방 만들기" description="이름과 인원을 정해요" closeLabel="닫기">
        <Field label="방 이름">
          <Input />
        </Field>
        <Button fullWidth onClick={() => setOpen(false)}>만들기</Button>
      </Modal>
    </>
  );
}

const meta = { title: "Components/Modal", id: "components-modal", component: Modal } satisfies Meta<typeof Modal>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { open: false, onOpenChange: () => {}, title: "방 만들기" },
  render: () => <ModalDemo />,
};
