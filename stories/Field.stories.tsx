import type { Meta, StoryObj } from "@storybook/react-vite";
import { Field, Input } from "../src";

const meta = {
  title: "Components/Field",
  id: "components-field",
  component: Field,
  args: { label: "방 이름", children: null },
  decorators: [(Story) => <div style={{ maxWidth: 360 }}><Story /></div>],
} satisfies Meta<typeof Field>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { hint: "최대 20자" },
  render: (args) => (
    <Field {...args}>
      <Input placeholder="크리스마스 정모" />
    </Field>
  ),
};

export const WithError: Story = {
  args: { hint: "최대 20자", error: "20자 이하로 입력해 주세요" },
  render: (args) => (
    <Field {...args}>
      <Input defaultValue="가나다라마바사아자차카타파하가나다라마바" />
    </Field>
  ),
};

export const Required: Story = {
  args: { hint: "꼭 입력해 주세요", required: true },
  render: (args) => (
    <Field {...args}>
      <Input placeholder="크리스마스 정모" />
    </Field>
  ),
};
