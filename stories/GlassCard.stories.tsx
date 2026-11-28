import type { Meta, StoryObj } from "@storybook/react-vite";
import { GlassCard } from "../src";

const meta = {
  title: "Components/GlassCard",
  id: "components-glasscard",
  component: GlassCard,
  argTypes: { padding: { control: "inline-radio", options: ["none", "sm", "md", "lg"] } },
  decorators: [
    (Story) => (
      <div
        style={{
          padding: 32,
          borderRadius: 16,
          background: "linear-gradient(135deg, #c24a58 0%, #ffe2b0 45%, #4a3e6a 100%)",
        }}
      >
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof GlassCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <GlassCard {...args} style={{ maxWidth: 320 }}>
      <h3 style={{ margin: "0 0 8px" }}>크리스마스 정모</h3>
      <p style={{ margin: 0 }}>12월 24일 저녁 7시, 함께 초대장을 만들어요.</p>
    </GlassCard>
  ),
};
