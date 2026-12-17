/**
 * Opens X's composer with a post's title, description and link filled in,
 * ready to post: `npm run share zed`, or `npm run share` for the newest
 * published post.
 */
import { parseDate } from "../src/lib/format-date.ts";
import { origin } from "../src/lib/info.ts";
import { getPublished } from "./posts.ts";
import { execFile } from "node:child_process";

const posts = await getPublished();

const slug = process.argv[2];
const post = slug
	? posts.find((post) => post.slug === slug)
	: posts.sort(
			(a, b) => parseDate(b.date).getTime() - parseDate(a.date).getTime(),
		)[0];

if (!post) {
	console.error(
		slug ? `No published post named ${slug}.md` : "No published posts",
	);
	process.exit(1);
}

const text = `${post.title}\n\n${post.description}\n\n${origin}/posts/${post.slug}`;
const url = `https://x.com/intent/post?text=${encodeURIComponent(text)}`;

console.log(`${text}\n\n${url}`);

const open = { darwin: "open", win32: "explorer" }[process.platform as string];
execFile(open ?? "xdg-open", [url]);
