import type { StorybookConfig } from "@storybook/react-vite";

const config: StorybookConfig = {
  framework: "@storybook/react-vite",
  stories: ["../stories/**/*.mdx", "../stories/**/*.stories.tsx"],
  addons: ["@storybook/addon-a11y", "@storybook/addon-docs"],
  core: { disableTelemetry: true },
  // GitHub Pages(/design-system/)에 배포할 때만 STORYBOOK_BASE를 지정한다.
  viteFinal: (viteConfig) => ({ ...viteConfig, base: process.env.STORYBOOK_BASE ?? "/" }),
};

export default config;
