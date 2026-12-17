import { readFile, readdir } from "node:fs/promises";

const content = new URL("../src/content/", import.meta.url);

const frontmatter = (source: string) => {
	const block = /^---\n([\s\S]*?)\n---/.exec(source)?.[1] ?? "";
	const field = (name: string) =>
		new RegExp(`^${name}:\\s*(.*)$`, "m")
			.exec(block)?.[1]
			?.trim()
			.replace(/^(["'])(.*)\1$/, "$2") ?? "";
	return {
		title: field("title"),
		description: field("description"),
		date: field("date"),
	};
};

/** Published posts only: drafts start with `-`, the template with `+`. */
export const getPublished = async () => {
	const files = (await readdir(content)).filter(
		(file) => file.endsWith(".md") && !/^[-+]/.test(file),
	);

	return Promise.all(
		files.map(async (file) => ({
			slug: file.slice(0, -3),
			...frontmatter(await readFile(new URL(file, content), "utf-8")),
		})),
	);
};
