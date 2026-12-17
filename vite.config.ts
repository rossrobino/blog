import { codeControls } from "./src/lib/code-controls.ts";
import { FrontmatterSchema } from "./src/lib/schema.ts";
import { youtubeEmbed } from "./src/lib/youtube-embed.ts";
import { adapter } from "@domcojs/vercel";
import { md } from "@robino/md";
import { highlighter } from "@robino/md/highlight";
import langAstro from "@shikijs/langs/astro";
import langBash from "@shikijs/langs/bash";
import langCss from "@shikijs/langs/css";
import langDiff from "@shikijs/langs/diff";
import langHtml from "@shikijs/langs/html";
import langJson from "@shikijs/langs/json";
import langMd from "@shikijs/langs/md";
import langSql from "@shikijs/langs/sql";
import langSvelte from "@shikijs/langs/svelte";
import langTsx from "@shikijs/langs/tsx";
import langYml from "@shikijs/langs/yml";
import tailwindcss from "@tailwindcss/vite";
import { domco } from "domco";
import { defineConfig } from "vite";

export default defineConfig({
	build: { minify: true },
	oxc: { jsx: { throwIfNamespace: false } },
	plugins: [
		domco({ adapter: adapter({ trailingSlash: false }) }),
		tailwindcss(),
		md({
			FrontmatterSchema,
			highlighter: highlighter({
				langs: [
					langCss,
					langHtml,
					langTsx,
					langSvelte,
					langDiff,
					langBash,
					langJson,
					langSql,
					langMd,
					langAstro,
					langYml,
				],
				langAlias: { js: "tsx", ts: "tsx", jsx: "tsx", mdx: "md" },
			}),
			plugins: [youtubeEmbed, codeControls],
		}),
	],
});
