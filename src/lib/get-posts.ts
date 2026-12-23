import { external } from "@/external";
import { formatDate, parseDate } from "@/lib/format-date";
import { getSlug, isDraft } from "@/lib/get-slug";
import type { Story } from "@/lib/types";
import type { Heading } from "@robino/md";

const content = {
	headings: import.meta.glob<Heading[]>("../content/*.md", {
		import: "headings",
	}),
	html: import.meta.glob<string>("../content/*.md", { import: "html" }),
	source: import.meta.glob<string>("../content/*.md", { import: "source" }),
};

const metadata = import.meta.glob<Omit<Story, "slug" | "draft">>(
	"../content/*.md",
	{ eager: true, import: "frontmatter", query: "?frontmatter" },
);

/** Path of each post's file, by slug. */
const paths = new Map<string, string>();

for (const path in metadata) {
	const slug = getSlug(path);
	const other = paths.get(slug);
	if (other) throw new Error(`${path} and ${other} have the same slug`);
	paths.set(slug, path);
}

const byDate = (a: Story, b: Story) =>
	parseDate(b.date).getTime() - parseDate(a.date).getTime();

export const getLocalPosts = () => {
	const posts: Story[] = [];

	for (const path in metadata) {
		posts.push({
			...metadata[path]!,
			slug: getSlug(path),
			draft: isDraft(path),
		});
	}

	return posts
		.sort(byDate)
		.filter((post) => !post.draft || import.meta.env.DEV);
};

/** Loads one published post on demand, including drafts in development. */
export const getPost = async (slug: string) => {
	const post = localPosts.find((post) => post.slug === slug);
	if (!post) return;

	const path = paths.get(slug)!;
	const [headings, html, source] = await Promise.all([
		content.headings[path]!(),
		content.html[path]!(),
		content.source[path]!(),
	]);

	return { ...post, headings, html, source, file: path.split("/").pop()! };
};

const getPosts = () =>
	[
		...external.map((post) => ({ ...post, date: formatDate(post.date) })),
		...getLocalPosts(),
	].sort(byDate);

export const posts = getPosts();
export const localPosts = getLocalPosts();
