import type { Decorator, Preview } from "@storybook/react-vite";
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

const withTheme: Decorator = (Story, context) => {
  const theme = context.globals.theme === "light" ? "light" : "dark";
  document.documentElement.setAttribute("data-ds-theme", theme);
  return (
    <div className="ds-root" style={{ padding: 24, minHeight: "100%", boxSizing: "border-box" }}>
      <Story />
    </div>
  );
};

const preview: Preview = {
  tags: ["autodocs"],
  decorators: [withTheme],
  initialGlobals: { theme: "dark" },
  globalTypes: {
    theme: {
      description: "테마",
      toolbar: {
        title: "테마",
        icon: "circlehollow",
        items: [
          { value: "dark", title: "어두운 테마" },
          { value: "light", title: "밝은 테마" },
        ],
        dynamicTitle: true,
      },
    },
  },
  parameters: {
    backgrounds: { disabled: true },
    layout: "fullscreen",
    a11y: { test: "error" },
    controls: { matchers: { color: /(background|color)$/i } },
  },
};

export default preview;
