/**
 * After a local build, names each published post that isn't on the live site
 * yet, as a reminder to share it on X once it's deployed. Skipped on Vercel,
 * and never fails the build.
 */
import { origin } from "../src/lib/info.ts";
import { getPublished } from "./posts.ts";

if (!process.env.VERCEL) {
	try {
		const res = await fetch(`${origin}/rss`, {
			signal: AbortSignal.timeout(5000),
		});
		const rss = res.ok ? await res.text() : "";

		// an empty or failed feed would make every post look new
		if (rss.includes("<item>")) {
			for (const post of await getPublished()) {
				if (!rss.includes(`${origin}/posts/${post.slug}<`)) {
					console.log(
						`\nNew post: ${post.slug}. Once it's deployed, run \`npm run share ${post.slug}\` to post it to X.`,
					);
				}
			}
		}
	} catch {}
}
