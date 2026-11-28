import type { Meta, StoryObj } from "@storybook/react-vite";
import { Stepper } from "../src";

const meta = {
  title: "Components/Stepper",
  id: "components-stepper",
  component: Stepper,
  args: {
    label: "전체 인원",
    min: 2,
    max: 8,
    defaultValue: 4,
    format: (v: number) => `${v}명`,
    valueText: (v: number) => `${v}명`,
    decrementLabel: "인원 줄이기",
    incrementLabel: "인원 늘리기",
  },
} satisfies Meta<typeof Stepper>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Disabled: Story = { args: { disabled: true } };
export const LargeStep: Story = { args: { min: 0, max: 100, step: 1, largeStep: 10, defaultValue: 20 } };
