import type { Meta, StoryObj } from "@storybook/react-vite";
import { Avatar, AvatarGroup } from "../src";

// 1x1 PNG를 늘려 그리는 자리표시 이미지(네트워크 없이 확인).
const PNG =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";

const meta = {
  title: "Components/Avatar",
  id: "components-avatar",
  component: Avatar,
  args: { name: "민지" },
  argTypes: { size: { control: "inline-radio", options: ["sm", "md", "lg"] } },
} satisfies Meta<typeof Avatar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Initials: Story = {};
export const Image: Story = { args: { src: PNG } };
export const UnsafeSrcFallsBack: Story = {
  name: "안전하지 않은 src는 이니셜로",
  args: { src: "javascript:alert(1)" },
};
export const Group: StoryObj<typeof AvatarGroup> = {
  render: () => (
    <AvatarGroup label="참여자" max={3} formatMore={(n) => `외 ${n}명`}>
      <Avatar name="민지" />
      <Avatar name="준호" />
      <Avatar name="서연" />
      <Avatar name="하늘" />
      <Avatar name="도윤" />
    </AvatarGroup>
  ),
};
