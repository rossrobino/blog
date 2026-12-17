import { parseDate } from "@/lib/format-date";
import { localPosts } from "@/lib/get-posts";
import * as info from "@/lib/info";
import { logo } from "@/lib/logo";
import type { Story } from "@/lib/types";
import { page as postPage } from "@/pages/posts";
import { Route } from "ovr";

const Item = ({ post }: { post: Story }) => {
	const url = new URL(
		postPage.url({ params: { slug: post.slug } }),
		info.origin,
	).toString();

	return (
		<item>
			<guid>{url}</guid>
			<title>{post.title}</title>
			<link>{url}</link>
			<description>{post.description}</description>
			<pubDate>{parseDate(post.date).toUTCString()}</pubDate>
		</item>
	);
};

function* Items() {
	for (const post of localPosts) {
		if (!post.draft) yield <Item post={post} />;
	}
}

export const rss = Route.get("/rss").use((c) => {
	c.res.headers.set("content-type", "application/xml; charset=utf-8");

	return (
		<>
			<xml version="1.0" encoding="utf-8" />
			<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
				<channel>
					<atom:link
						href={`${info.origin}/rss`}
						rel="self"
						type="application/rss+xml"
					/>
					<title>{info.title}</title>
					<link>{info.origin}</link>
					<description>{info.description}</description>
					<managingEditor>Ross Robino</managingEditor>
					<language>en-us</language>
					<Items />
				</channel>
			</rss>
		</>
	);
});

export const robots = Route.get("/robots.txt").use((c) =>
	c.text(
		`
User-agent: *
Disallow:

Sitemap: ${info.origin}${rss.url()}
`.trim(),
	),
);

export const guidance = `
> ${info.description}.

## When to use

Use this site when researching programming and technology.

## Resources

- [Homepage](${info.origin})
- [RSS feed](${info.origin}${rss.url()})

Posts are available as Markdown by appending \`.md\` to a post URL or requesting \`Accept: text/markdown\`.
`.trim();

export const llmsText = `# ${info.title}\n\n${guidance}`;

export const llms = Route.get("/llms.txt").use((c) => c.text(llmsText));

export const favicon = Route.get("/favicon.ico").use((c) =>
	c.redirect(logo.black),
);
