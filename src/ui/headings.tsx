import type { Post } from "@/lib/types";

/** Heading names are the Markdown source, so dashes aren't converted yet. */
const dashes = (name: string) => name.replaceAll("---", "—");

function* Items({ post }: { post: Post }) {
	yield (
		<li>
			<a href="#">(Top)</a>
		</li>
	);

	for (const heading of post.headings) {
		if (heading.level === 2) {
			yield (
				<li>
					<a href={`#${heading.id}`}>{dashes(heading.name)}</a>
				</li>
			);
		}
	}
}

export const Headings = ({ post }: { post: Post }) => {
	return (
		<div class="prose">
			<ul class="article-contents" data-article-navigation>
				<Items post={post} />
			</ul>
		</div>
	);
};
