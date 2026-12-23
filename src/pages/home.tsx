import { parseDate } from "@/lib/format-date";
import { getPost, posts } from "@/lib/get-posts";
import * as info from "@/lib/info";
import { normalize, topic, withKeyword } from "@/lib/topics";
import type { Story } from "@/lib/types";
import { Layout } from "@/pages/layout";
import { page as postPage } from "@/pages/posts";
import { llmsText } from "@/pages/seo";
import { Head } from "@/ui/head";
import { LeadHeader } from "@/ui/story-header";
import { clsx } from "clsx";
import { Render, Route } from "ovr";

const preview = (post: Story, { length = 3, minimum = 0 } = {}) => {
	const paragraphs =
		"html" in post && typeof post.html === "string"
			? post.html
					.replace(
						/<(iframe|video|audio|picture|figure|object|e-chart)\b[^>]*>[\s\S]*?<\/\1>/gi,
						"",
					)
					.replace(/<(img|embed)\b[^>]*>/gi, "")
					.match(/<p(?:\s[^>]*)?>[\s\S]*?<\/p>/g)
					?.filter((paragraph) => paragraph.replace(/<[^>]+>/g, "").trim())
			: undefined;

	if (!paragraphs?.length) {
		return `<p>${post.description}</p>`;
	}

	const excerpt = [];
	let size = 0;

	for (const paragraph of paragraphs) {
		if (excerpt.length >= length && size >= minimum) break;

		excerpt.push(paragraph);
		size += paragraph.replace(/<[^>]+>/g, "").trim().length;
	}

	return excerpt
		.map((paragraph, i) =>
			i === excerpt.length - 1 && paragraphs.length > excerpt.length
				? paragraph.replace(/<\/p>$/, "…</p>")
				: paragraph,
		)
		.join("");
};

/** Whether a post is only headings and paragraphs, which its preview can hold. */
const plain = (post: Story) =>
	"html" in post &&
	typeof post.html === "string" &&
	!/<(img|iframe|video|audio|canvas|embed|object|e-chart|hr)\b/i.test(
		post.html,
	) &&
	!post.html
		.replace(/<(h[1-6]|p)(?:\s[^>]*)?>[\s\S]*?<\/\1>/g, "")
		.replace(/<[^>]+>/g, "")
		.trim();

const outside = (slug: string) =>
	slug.startsWith("http://") || slug.startsWith("https://");

const href = (slug: string) =>
	outside(slug) ? slug : postPage.url({ params: { slug } });

const Excerpt = ({
	post,
	length,
	minimum,
}: {
	post: Story;
	length?: number;
	minimum?: number;
}) => Render.raw({ markup: preview(post, { length, minimum }) });

const Lead = ({ post, sides }: { post: Story; sides: boolean }) => (
	<article
		class={clsx(
			"flex min-h-0 flex-col pt-8 pb-9 lg:pb-10",
			sides && "newspaper-column-rule lg:pr-8",
		)}
	>
		<LeadHeader post={post} href={href(post.slug)} />
		<div class="newspaper-lead-preview min-h-80 flex-1">
			<div
				data-preview-truncate
				data-preview-plain={plain(post)}
				class="newspaper-lead-copy prose mx-auto max-w-none first-letter:float-left first-letter:mr-2 first-letter:text-6xl first-letter:leading-[0.8] first-letter:font-black sm:columns-2 sm:gap-8"
			>
				<Excerpt post={post} length={12} minimum={6000} />
			</div>
		</div>
		{/* hidden by the client when the preview turns out to be the whole post */}
		<p class="mt-6 shrink-0 text-end" data-preview-more>
			<a
				class="inline-flex items-center gap-1.5 font-bold tracking-wider"
				href={href(post.slug)}
			>
				<span>Continue reading</span>
				<span
					class="icon-[ph--arrow-right] text-base"
					aria-hidden="true"
				></span>
			</a>
		</p>
	</article>
);

/** `stretched` makes the link cover its row, which must be `relative`. */
const StoryLink = ({
	post,
	stretched = false,
}: {
	post: Story;
	stretched?: boolean;
}) => {
	const external = outside(post.slug);

	return (
		<a
			href={href(post.slug)}
			class={clsx(
				stretched &&
					"no-underline group-hover:underline after:absolute after:inset-0 focus-visible:outline-none",
			)}
			{...(external ? { rel: "noopener noreferrer", target: "_blank" } : {})}
		>
			{post.title}
			{external && (
				<>
					{" "}
					<span
						class="icon-[ph--arrow-up-right] align-middle text-sm"
						aria-hidden="true"
					></span>
					<span class="sr-only"> (opens in a new tab)</span>
				</>
			)}
		</a>
	);
};

function* Briefs({ stories }: { stories: Story[] }) {
	for (const post of stories) {
		yield (
			<article class="pb-8">
				<h3 class="text-xl leading-tight font-bold text-balance">
					<StoryLink post={post} />
				</h3>
				<p class="mt-2 text-sm leading-relaxed text-pretty italic">
					{post.description}
				</p>
				<p class="mt-3 text-xs tracking-wider uppercase">{post.date}</p>
			</article>
		);
	}
}

const Features = ({
	lead,
	secondary,
	filter,
}: {
	lead: Story;
	secondary: Story[];
	filter: string;
}) => (
	<section
		class={clsx(
			"grid",
			secondary.length > 0 && "lg:grid-cols-[minmax(0,2.6fr)_minmax(0,1fr)]",
		)}
		aria-label={`Front page, filtered to ${filter} posts.`}
	>
		<Lead post={lead} sides={secondary.length > 0} />

		{secondary.length > 0 && (
			<section
				aria-label="More top stories"
				class="grid content-start sm:grid-cols-2 sm:gap-x-8 lg:grid-cols-1 lg:pt-8 lg:pl-8"
			>
				<Briefs stories={secondary} />
			</section>
		)}
	</section>
);

const shortDate = new Intl.DateTimeFormat("en-US", {
	month: "short",
	day: "numeric",
	timeZone: "UTC",
});

function* ArchiveRows({ stories }: { stories: Story[] }) {
	for (const post of stories) {
		yield (
			// the whole row is the link
			<li class="group hover:bg-muted has-focus-visible:bg-muted has-focus-visible:outline-foreground relative -mx-3 grid grid-cols-[4rem_minmax(0,1fr)] items-baseline gap-x-4 rounded-md px-3 py-2 has-focus-visible:outline-2 sm:grid-cols-[4rem_minmax(0,1fr)_auto]">
				<time
					class="text-muted-foreground font-mono text-sm"
					datetime={parseDate(post.date).toISOString().slice(0, 10)}
				>
					{shortDate.format(parseDate(post.date))}
				</time>
				<span class="font-heading text-lg leading-snug font-bold">
					<StoryLink post={post} stretched />
				</span>
				<span class="text-muted-foreground hidden text-xs tracking-[0.13em] uppercase sm:inline">
					{topic(post)}
				</span>
			</li>
		);
	}
}

function* ArchiveYears({ stories }: { stories: Story[] }) {
	const years = Map.groupBy(stories, (post) =>
		parseDate(post.date).getUTCFullYear(),
	);

	for (const [year, posts] of years) {
		yield (
			<section
				class="border-foreground/35 grid gap-x-8 gap-y-3 border-t pt-6 pb-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,5fr)]"
				aria-label={String(year)}
			>
				<h2 class="text-3xl leading-none font-black lg:sticky lg:top-6 lg:self-start">
					{year}
				</h2>
				<ol class="list-none">
					<ArchiveRows stories={posts} />
				</ol>
			</section>
		);
	}
}

const Archive = ({ stories }: { stories: Story[] }) => (
	<section class="mt-8" aria-label="Archive">
		<ArchiveYears stories={stories} />
	</section>
);

async function* Front({ filter }: { filter: string }) {
	const filtered = filter === "all" ? posts : withKeyword(posts, filter);
	const lead =
		filtered.find((post) => !outside(post.slug)) ??
		filtered.find((post) => outside(post.slug));
	const secondary = filtered.filter((post) => post !== lead).slice(0, 4);

	yield lead ? (
		<Features
			lead={(await getPost(lead.slug)) ?? lead}
			secondary={secondary}
			filter={filter}
		/>
	) : (
		<p>No posts found for this topic.</p>
	);

	const archive = filtered.filter(
		(post) => post !== lead && !secondary.includes(post),
	);

	if (archive.length > 0) yield <Archive stories={archive} />;
}

export const page = Route.get("/").use((c) => {
	if (c.markdown(llmsText)) return;

	const filter = normalize(c.url.searchParams.get("filter") ?? "all");
	const all = filter === "all";

	return (
		<Layout
			head={
				<Head
					title={all ? info.title : `${info.title} - ${filter}`}
					canonical={all ? page.url() : page.url({ search: { filter } })}
				/>
			}
			current={filter}
			joined
			route={page}
		>
			<main id="content">
				<Front filter={filter} />
			</main>
		</Layout>
	);
});
