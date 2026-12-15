import createMDX from "@next/mdx";
import remarkGfm from "remark-gfm";
import remarkSlug from "remark-slug";

const withMDX = createMDX({
	options: {
		remarkPlugins: [remarkGfm, remarkSlug],
	},
});

/** @type {import('next').NextConfig} */
const nextConfig = {
	reactStrictMode: true,
	output: "export",
	trailingSlash: true,
	basePath:
		process.env.NODE_ENV === "production" ? "/mantine-bites" : undefined,
	pageExtensions: ["ts", "tsx", "mdx"],
	eslint: {
		ignoreDuringBuilds: true,
	},
	images: {
		unoptimized: true,
	},
	webpack: (config) => {
		// This file in @mantine/schedule 9.7.1 checks at runtime for a default export that rrule does not have, and Next.js fails the build on it.
		config.module.rules.push({
			test: /expand-recurring-events\.mjs$/,
			parser: { importExportsPresence: false },
		});

		return config;
	},
};

export default withMDX(nextConfig);
