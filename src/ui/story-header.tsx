import { author, homepage } from "@/lib/info";
import { section } from "@/lib/section";
import type { Story } from "@/lib/types";
import { clsx } from "clsx";

/** Headline block for the front page's lead, set as large as its length allows. */
export const LeadHeader = ({ post, href }: { post: Story; href: string }) => (
	<header class="newspaper-lead-header pb-8">
		<p class="mb-3 text-xs font-bold tracking-[0.16em] uppercase">
			{post.date} · {section(post)}
		</p>
		<h2
			class={clsx(
				"newspaper-lead-headline font-black text-balance",
				post.title.length > 45
					? "newspaper-lead-headline-long"
					: post.title.length > 18 && "newspaper-lead-headline-medium",
			)}
		>
			<a href={href}>{post.title}</a>
		</h2>
		<p class="mt-5 max-w-[58ch] text-lg leading-relaxed text-balance italic sm:text-xl">
			{post.description}
		</p>
	</header>
);

/** Headline block for a full story. */
export const StoryHeader = ({ post }: { post: Story }) => (
	<header class="border-foreground/35 border-b pt-4 pb-10 text-center">
		<div class="mx-auto max-w-[90ch]">
			<h1 class="mx-auto max-w-[18ch] font-black text-balance">{post.title}</h1>
			<p class="mx-auto mt-4 max-w-[58ch] text-base leading-relaxed text-balance italic sm:text-lg">
				{post.description}
			</p>
			<p class="mt-7 text-xs font-bold tracking-[0.14em] uppercase">
				By <a href={homepage}>{author}</a>
			</p>
		</div>
	</header>
);
