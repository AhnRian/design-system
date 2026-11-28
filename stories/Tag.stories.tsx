import type { Meta, StoryObj } from "@storybook/react-vite";
import { StatusDot, Tag } from "../src";

const meta = {
  title: "Components/Tag",
  id: "components-tag",
  component: Tag,
  args: { children: "방장" },
  argTypes: { variant: { control: "inline-radio", options: ["neutral", "accent", "glow"] } },
} satisfies Meta<typeof Tag>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Neutral: Story = { args: { variant: "neutral", children: "neutral" } };
export const Accent: Story = { args: { variant: "accent" } };
export const Glow: Story = { args: { variant: "glow", children: "NEW" } };
export const Variants: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
      <Tag>neutral</Tag>
      <Tag variant="accent">방장</Tag>
      <Tag variant="glow">NEW</Tag>
    </div>
  ),
};

export const Status: StoryObj<typeof StatusDot> = {
  name: "StatusDot",
  render: () => (
    <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
      <StatusDot label="지금 3명이 함께 쓰는 중" />
      <StatusDot status="idle" label="쉬는 중" />
    </div>
  ),
};
