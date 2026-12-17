import type { Options } from "@robino/md";

export const youtubeEmbed: NonNullable<Options["plugins"]>[number] = (md) => {
	const originalImage = md.renderer.rules.image!;

	md.renderer.rules.image = (tokens, i, opts, env, self) => {
		const token = tokens[i];
		const src = token?.attrGet("src");

		if (typeof src === "string" && src.startsWith("yt:")) {
			const title = token?.content || token?.attrGet("alt") || "YouTube video";

			return /* html */ `
	<iframe
		loading="lazy"
		title="${title}"
		src="https://www.youtube-nocookie.com/embed/${src.slice(3)}"
		allowfullscreen
		allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
	></iframe>
	`.trim();
		}

		return originalImage(tokens, i, opts, env, self);
	};
};
