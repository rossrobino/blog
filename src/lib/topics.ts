import { posts } from "@/lib/get-posts";
import type { Story } from "@/lib/types";

/** TypeScript posts are listed with JavaScript. */
export const normalize = (keyword: string) =>
	keyword === "typescript" ? "javascript" : keyword;

const keywords = (post: Story) => new Set(post.keywords.map(normalize));

const getTopics = (stories: Story[]) => {
	const counts = new Map<string, number>();

	for (const post of stories) {
		for (const keyword of keywords(post)) {
			counts.set(keyword, (counts.get(keyword) ?? 0) + 1);
		}
	}

	return [...counts]
		.sort(([, a], [, b]) => b - a)
		.slice(0, 5)
		.map(([keyword]) => keyword);
};

/** The most used keywords, not counting drafts so they match in development. */
export const topics = getTopics(posts.filter((post) => !post.draft));

/** The keyword a post is labeled with: its first top one, or else its first. */
export const topic = (post: Story) => {
	const all = [...keywords(post)];
	return all.find((keyword) => topics.includes(keyword)) ?? all[0] ?? "";
};

const acronyms = ["ai", "api", "css", "html", "jsdoc", "jsx", "mcp", "npm"];

/** A keyword as it's written in a sentence. */
export const topicName = (keyword: string) => {
	if (keyword === "javascript") return "JavaScript";
	if (acronyms.includes(keyword)) return keyword.toUpperCase();
	return keyword.charAt(0).toUpperCase() + keyword.slice(1);
};

/** Posts with a keyword, whether or not it's one of the top ones. */
export const withKeyword = (stories: Story[], keyword: string) =>
	stories.filter((post) => keywords(post).has(keyword));
