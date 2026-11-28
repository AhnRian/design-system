import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button, Field, GlassCard, Input, Modal, Stepper } from "../src";

function RoomForm() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [count, setCount] = useState(4);
  const error = name.length > 20 ? "20자 이하로 입력해 주세요" : undefined;
  return (
    <GlassCard as="section" aria-label="방 만들기 폼" style={{ maxWidth: 480 }}>
      <div style={{ display: "grid", gap: 20 }}>
        <Field label="방 이름" hint="최대 20자" error={error} required>
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="크리스마스 정모" />
        </Field>
        <Stepper
          label="전체 인원"
          min={2}
          max={8}
          value={count}
          onValueChange={setCount}
          valueText={(v) => `${v}명`}
          format={(v) => `${v}명`}
          decrementLabel="인원 줄이기"
          incrementLabel="인원 늘리기"
        />
        <Button onClick={() => setOpen(true)}>방 만들기</Button>
      </div>
      <Modal open={open} onOpenChange={setOpen} title="방 만들기" description="이름과 인원을 정해요" closeLabel="닫기">
        <Field label="방 이름">
          <Input />
        </Field>
        <Button fullWidth onClick={() => setOpen(false)}>만들기</Button>
      </Modal>
    </GlassCard>
  );
}

const meta = { title: "Examples/방 만들기 폼", id: "examples-room-form", parameters: { layout: "fullscreen" } } satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { render: () => <RoomForm /> };
