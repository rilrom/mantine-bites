import { dirname, join } from "node:path";
import type { StorybookConfig } from "@storybook/react-vite";

function getAbsolutePath(value: string): string {
	return dirname(require.resolve(join(value, "package.json")));
}

const config: StorybookConfig = {
	stories: ["../../../packages/*/src/**/*.story.@(js|jsx|mjs|ts|tsx)"],
	addons: [
		{
			name: getAbsolutePath("@storybook/addon-essentials"),
			options: { docs: false },
		},
		getAbsolutePath("storybook-dark-mode"),
	],
	framework: {
		name: getAbsolutePath("@storybook/react-vite") as "@storybook/react-vite",
		options: {},
	},
	viteFinal: (config) => ({
		...config,
		build: { ...config.build, chunkSizeWarningLimit: 600 },
	}),
};

export default config;
