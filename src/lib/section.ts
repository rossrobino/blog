import type { Story } from "@/lib/types";

/** The journal's sections in the order they're listed, with their keywords. */
const sections = {
	ai: ["ai", "gpt", "openai", "mcp", "webmcp"],
	web: [
		"web",
		"html",
		"css",
		"tailwind",
		"tailwindcss",
		"accessibility",
		"aria",
		"performance",
		"etag",
		"rendering",
		"view transitions",
		"invoker",
		"site search",
	],
	javascript: [
		"javascript",
		"typescript",
		"npm",
		"vite",
		"memo",
		"markdown-it",
		"request",
	],
	svelte: ["svelte"],
	life: ["cooking", "finance", "investing", "writing"],
} as const satisfies Record<string, string[]>;

type Section = keyof typeof sections;

export const sectionNames = Object.keys(sections) as Section[];

const byKeyword = new Map<string, Section>(
	sectionNames.flatMap((name) =>
		sections[name].map((keyword) => [keyword, name] as const),
	),
);

/**
 * The one section a post is filed under: that of its first keyword that has
 * one, so a post's most important keywords should come first.
 */
export const section = (post: Story): Section => {
	for (const keyword of post.keywords) {
		const name = byKeyword.get(keyword);
		if (name) return name;
	}

	return "life";
};

/**
 * Posts in a section, or with a keyword when the filter isn't a section so
 * that links to a single keyword still work.
 */
export const inSection = (posts: Story[], filter: string) =>
	posts.filter((post) =>
		sectionNames.includes(filter as Section)
			? section(post) === filter
			: post.keywords.includes(filter),
	);
