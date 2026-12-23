import type { Options } from "@robino/md";
import { Render } from "ovr";

/** Adds an accessible Drab-powered copy control to fenced code blocks. */
export const codeControls: NonNullable<Options["plugins"]>[number] = (md) => {
	const fence =
		md.renderer.rules.fence ?? md.renderer.renderToken.bind(md.renderer);

	md.renderer.rules.fence = (tokens, i, opts, env, self) => {
		const token = tokens[i];

		if (!token?.markup.startsWith("`")) {
			return fence(tokens, i, opts, env, self);
		}

		const code = fence(tokens, i, opts, env, self);
		const info = token.info.trim();
		const lang = info.split(/\s+/)[0] || "Code";

		return /* html */ `
<div class="code-block my-6 -mx-6 sm:mx-0">
	${
		!info.endsWith("hide")
			? `<div class="flex items-center justify-between gap-2 px-2 pt-1">
		<span class="text-muted-foreground px-4 font-mono text-sm">${Render.escape({ markup: lang })}</span>
		<drab-share class="contents" text="${Render.escape({ attr: token.content })}">
			<button
				data-trigger
				type="button"
				class="text-muted-foreground ghost icon"
				aria-label="Copy code to clipboard"
			>
				<span data-content class="contents">
					<span class="icon-[ph--copy]" aria-hidden="true"></span>
				</span>
				<template data-swap>
					<span class="icon-[ph--check]" aria-hidden="true"></span>
				</template>
			</button>
		</drab-share>
	</div>`
			: ""
	}
	${code}
</div>
`.trim();
	};
};
