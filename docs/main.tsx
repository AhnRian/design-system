import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import "../src/styles/tokens.css";
import "../src/styles/base.css";
import "../src/styles/button.css";
import "../src/styles/field.css";
import "../src/styles/tag.css";
import "../src/styles/avatar.css";
import "../src/styles/stepper.css";
import "../src/styles/glass.css";
import "../src/styles/modal.css";
import "../src/styles/effects.css";
import "./demo.css";
import {
  Avatar, AvatarGroup, Bokeh, Button, Field, GlassCard, Input, Modal, Snowfall, StatusDot, Stepper, Tag, Twinkle,
} from "../src";

function App() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [count, setCount] = useState(4);
  const error = name.length > 20 ? "20자 이하로 입력해 주세요" : undefined;
  return (
    <main className="ds-root demo" data-ds-theme={theme}>
      <Bokeh /><Twinkle /><Snowfall count={40} />
      <div className="demo__inner">
        <h1>design-system</h1>
        <div className="demo__row">
          <Button variant="ghost" size="sm" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
            {theme === "dark" ? "밝은 테마" : "어두운 테마"}
          </Button>
        </div>
        <GlassCard as="section" aria-labelledby="buttons">
          <h2 id="buttons">Button</h2>
          <div className="demo__row">
            <Button>Primary</Button><Button variant="ghost">Ghost</Button><Button variant="subtle">Subtle</Button>
            <Button loading>Loading</Button><Button disabled>Disabled</Button>
          </div>
        </GlassCard>
        <GlassCard as="section" aria-labelledby="form">
          <h2 id="form">Field · Input · Stepper</h2>
          <div style={{ display: "grid", gap: 20 }}>
            <Field label="방 이름" hint="최대 20자" error={error} required>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="크리스마스 정모" />
            </Field>
            <Stepper label="전체 인원" min={2} max={8} value={count} onValueChange={setCount}
              valueText={(v) => `${v}명`} format={(v) => `${v}명`} decrementLabel="인원 줄이기" incrementLabel="인원 늘리기" />
          </div>
        </GlassCard>
        <GlassCard as="section" aria-labelledby="people">
          <h2 id="people">Tag · Avatar · StatusDot</h2>
          <div className="demo__row">
            <Tag>neutral</Tag><Tag variant="accent">방장</Tag><Tag variant="glow">NEW</Tag>
            <AvatarGroup label="참여자" max={3} formatMore={(n) => `외 ${n}명`}>
              <Avatar name="민지" /><Avatar name="준호" /><Avatar name="서연" /><Avatar name="하늘" /><Avatar name="도윤" />
            </AvatarGroup>
            <StatusDot label="지금 3명이 함께 쓰는 중" />
            <StatusDot status="idle" label="쉬는 중" />
          </div>
        </GlassCard>
        <GlassCard as="section" aria-labelledby="modal">
          <h2 id="modal">Modal</h2>
          <Button onClick={() => setOpen(true)}>방 만들기</Button>
          <Modal open={open} onOpenChange={setOpen} title="방 만들기" description="이름과 인원을 정해요" closeLabel="닫기">
            <Field label="방 이름"><Input /></Field>
            <Button fullWidth onClick={() => setOpen(false)}>만들기</Button>
          </Modal>
        </GlassCard>
      </div>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<StrictMode><App /></StrictMode>);
