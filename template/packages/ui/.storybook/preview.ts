import type { Preview } from "@storybook/react-vite";
import "../src/tokens.css";
import "../src/ui.css";

const preview: Preview = {
  parameters: {
    // Fail the story's accessibility check on any axe violation.
    a11y: { test: "error" },
  },
};

export default preview;
