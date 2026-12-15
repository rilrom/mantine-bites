const path = require("node:path");

module.exports = {
	rootDir: ".",
	testEnvironment: require.resolve("jest-environment-jsdom"),
	transform: {
		"^.+\\.[jt]sx?$": require.resolve("esbuild-jest"),
	},
	transformIgnorePatterns: [
		"/node_modules/(?!(\\.pnpm/[^/]+/node_modules/)?(lexical|@lexical|@preact)/)",
	],
	testMatch: ["**/?(*.)+(spec|test).ts?(x)"],
	setupFilesAfterEnv: [path.join(__dirname, "jsdom.mocks.cjs")],
	moduleNameMapper: {
		"\\.(css)$": require.resolve("identity-obj-proxy"),
		"^(\\.\\.?/.*)\\.js$": "$1",
	},
};
