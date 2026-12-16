import type { Meta, StoryObj } from "@storybook/react-vite";
import { TextField } from "./TextField";

const meta = {
  component: TextField,
  args: { label: "Title", placeholder: "What is this note about?" },
} satisfies Meta<typeof TextField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};
export const Filled: Story = { args: { defaultValue: "Weekly plan" } };
export const WithError: Story = { args: { error: "A note needs a title." } };
