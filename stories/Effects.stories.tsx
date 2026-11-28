import type { Meta, StoryObj } from "@storybook/react-vite";
import { Bokeh, Twinkle } from "../src";

const meta = {
  title: "Effects/Ambient",
  id: "effects-ambient",
  decorators: [
    (Story) => (
      <div style={{ position: "relative", height: 320, overflow: "hidden", borderRadius: 16 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const BokehEffect: Story = { name: "Bokeh", render: () => <Bokeh /> };
export const TwinkleEffect: Story = { name: "Twinkle", render: () => <Twinkle /> };
