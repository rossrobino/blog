/**
 * Posts each newly published blog post to X: its title, description and link.
 *
 * Runs after `vite build`. A post is new when the RSS feed of this build has it
 * and the live site's feed does not, so publishing a draft (renaming
 * `-slug.md` to `slug.md`) posts it on the deploy that makes it live.
 *
 * Only on Vercel production builds with the X credentials set, and never fails
 * the build: if anything goes wrong it logs and the deploy goes on.
 *
 * `node scripts/post-to-x.ts --dry-run` prints what it would post, and
 * `--slug zed` treats that post as new, to try it out.
 */
import { createHmac, randomBytes } from "node:crypto";
import { pathToFileURL } from "node:url";

const live = "https://int.pub/rss";
/** Older posts are never sent, whatever the feeds say. */
const maxAge = 7 * 24 * 60 * 60 * 1000;
/** More at once means something is off, such as the live feed changing shape. */
const maxPosts = 3;

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const forced = args.includes("--slug")
	? args[args.indexOf("--slug") + 1]
	: undefined;

const credentials = {
	consumerKey: process.env.X_API_KEY,
	consumerSecret: process.env.X_API_SECRET,
	token: process.env.X_ACCESS_TOKEN,
	tokenSecret: process.env.X_ACCESS_TOKEN_SECRET,
};

type Item = { title: string; link: string; description: string; date: Date };

const log = (message: string) => console.log(`[post-to-x] ${message}`);

const decode = (text: string) =>
	text
		.replaceAll("&lt;", "<")
		.replaceAll("&gt;", ">")
		.replaceAll("&quot;", '"')
		.replaceAll("&#39;", "'")
		.replaceAll("&amp;", "&");

const parse = (rss: string): Item[] =>
	[...rss.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, item]) => {
		const tag = (name: string) =>
			decode(
				item!.match(new RegExp(`<${name}>([\\s\\S]*?)</${name}>`))?.[1] ?? "",
			);
		return {
			title: tag("title"),
			link: tag("link"),
			description: tag("description"),
			date: new Date(tag("pubDate")),
		};
	});

/** The feed this build will serve, from the built server. */
const built = async () => {
	const url = pathToFileURL(`${process.cwd()}/dist/server/app.js`).href;
	const { default: app } = await import(url);
	const res: Response = await app.fetch(new Request(live));
	if (!res.ok) throw new Error(`The built feed answered ${res.status}`);
	return parse(await res.text());
};

/** X counts every link as 23 characters. */
const length = (text: string) =>
	[...text.replace(/https?:\/\/\S+/g, "x".repeat(23))].length;

const compose = (item: Item) => {
	let description = item.description;
	const text = () => `${item.title}\n\n${description}\n\n${item.link}`;
	while (length(text()) > 280 && description) {
		description = description.replace(/\s*\S+…?$/, "…");
		if (description === "…") description = "";
	}
	return text().replace("\n\n\n\n", "\n\n");
};

const percent = (value: string) =>
	encodeURIComponent(value).replace(
		/[!'()*]/g,
		(c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`,
	);

/** OAuth 1.0a for the account the access token belongs to. */
const authorization = (method: string, url: string) => {
	const oauth: Record<string, string> = {
		oauth_consumer_key: credentials.consumerKey!,
		oauth_nonce: randomBytes(16).toString("hex"),
		oauth_signature_method: "HMAC-SHA1",
		oauth_timestamp: String(Math.floor(Date.now() / 1000)),
		oauth_token: credentials.token!,
		oauth_version: "1.0",
	};
	const parameters = Object.keys(oauth)
		.sort()
		.map((key) => `${percent(key)}=${percent(oauth[key]!)}`)
		.join("&");
	const base = [method, percent(url), percent(parameters)].join("&");
	const key = `${percent(credentials.consumerSecret!)}&${percent(credentials.tokenSecret!)}`;
	oauth.oauth_signature = createHmac("sha1", key).update(base).digest("base64");
	return `OAuth ${Object.keys(oauth)
		.sort()
		.map((key) => `${percent(key)}="${percent(oauth[key]!)}"`)
		.join(", ")}`;
};

const post = async (text: string) => {
	const url = "https://api.x.com/2/tweets";
	const res = await fetch(url, {
		method: "POST",
		headers: {
			authorization: authorization("POST", url),
			"content-type": "application/json",
		},
		body: JSON.stringify({ text }),
	});
	const body = await res.text();
	if (!res.ok) throw new Error(`X answered ${res.status}: ${body}`);
	return (JSON.parse(body) as { data: { id: string } }).data.id;
};

const run = async () => {
	if (!dryRun && process.env.VERCEL_ENV !== "production") {
		return log("not a production build, skipping");
	}
	if (!dryRun && Object.values(credentials).some((value) => !value)) {
		return log("X credentials are not set, skipping");
	}

	const res = await fetch(live, { signal: AbortSignal.timeout(10_000) });
	if (!res.ok) return log(`live feed answered ${res.status}, skipping`);
	const published = new Set(parse(await res.text()).map((item) => item.link));
	if (published.size === 0) return log("live feed has no posts, skipping");

	const items = (await built()).filter((item) =>
		forced
			? item.link.endsWith(`/posts/${forced}`)
			: !published.has(item.link) && Date.now() - item.date.getTime() < maxAge,
	);

	if (items.length === 0) return log("no new posts");
	if (items.length > maxPosts) {
		return log(`${items.length} new posts is more than ${maxPosts}, skipping`);
	}

	for (const item of items) {
		const text = compose(item);
		if (dryRun) {
			log(`would post:\n\n${text}\n`);
			continue;
		}
		const id = await post(text);
		log(`posted ${item.link}: https://x.com/i/status/${id}`);
	}
};

try {
	await run();
} catch (error) {
	log(`failed, the deploy goes on: ${error}`);
}
