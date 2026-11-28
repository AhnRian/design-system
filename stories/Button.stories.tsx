import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button, IconButton } from "../src";

const meta = {
  title: "Components/Button",
  id: "components-button",
  component: Button,
  args: { children: "방 만들기" },
  argTypes: {
    variant: { control: "inline-radio", options: ["primary", "ghost", "subtle"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = { args: { variant: "primary" } };
export const Ghost: Story = { args: { variant: "ghost", children: "취소" } };
export const Subtle: Story = { args: { variant: "subtle", children: "나중에" } };
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
      <Button {...args} size="sm">작게</Button>
      <Button {...args} size="md">보통</Button>
      <Button {...args} size="lg">크게</Button>
    </div>
  ),
};
export const Loading: Story = { args: { loading: true, children: "만드는 중" } };
export const Disabled: Story = { args: { disabled: true, children: "만들 수 없어요" } };

const Star = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" />
  </svg>
);

export const Icon: StoryObj<typeof IconButton> = {
  name: "IconButton",
  render: () => (
    <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
      <IconButton aria-label="즐겨찾기" icon={<Star />} />
      <IconButton aria-label="즐겨찾기" icon={<Star />} variant="subtle" />
      <IconButton aria-label="즐겨찾기" icon={<Star />} variant="primary" size="lg" />
    </div>
  ),
};
