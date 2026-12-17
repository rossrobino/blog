---
title: Stop building AI features. Start building software AI can use.
description: What I learned building a recipe book and meal planner that works with your AI assistant.
keywords: ai, mcp, software development
date: 2026, 12, 05
---

## Super app

What kind of apps should people be building in 2027? Turns out many are building the same thing. The "super app" is coming, [ChatGPT](https://chatgpt.com), [Claude](https://claude.ai), [Muse](https://muse.ai), [Grok Bot](https://grok.com), [Antigravity](https://antigravity.google), [Raycast Agents](https://www.raycast.com/agents), [T3 Code](https://t3.codes), [OpenCode](https://opencode.ai), [Copilot](https://copilot.com)... are all aiming to become the best way to interact with AI.

These apps ship new features all the time and are slowly replacing all of the SaaS products traditionally used. You can code, create and edit images or videos, write, analyze data, create presentations,

## Connectors

If you aren't trying to build the super app, what's left? Well everything the super apps connect to of course. "Connectors" or "Plugins" seem to be the most widely used terms for integrations with these apps. And [MCP](https://modelcontextprotocol.io/docs/2026-07-28/getting-started/intro) has been blessed by Anthropic as the way connectors will work across platforms.

I set out to build something new, one of the main ways AI has helped me recently is meal planning. My wife generated a few months of meal planning for us and it helped us decide what to eat for dinner most weeks and catered the meals to our preferences and seasonal ingredients. I had just started working on a new version of my JS framework `ovr` to be catered toward making apps for agents. Naturally, I decided to over-engineer her meal planning idea into an app and created [Weeknights](https://weeknights.org).

## Is UI still necessary?

I'd say yes. [GPT-6](https://openai.com/index/gpt-6-for-everyone/) is challenging many traditional user interfaces currently with its _Intelligent UI_. It makes you custom [wikiHow](https://www.wikihow.com/Apologize-to-a-Cat) articles, todo lists, draws graphs and more. I'm sure they will keep adding more features making the chat text secondary to the proper components.

I think message threads + UI fall short in coming back to the same data and having the highest quality UI available for what you are trying to do.

### High quality

AI can generate incredible user interfaces now. Each model has unique capabilities and styles for UI design. Anthropic models have historically been the bar for the highest quality work while people are also liking GPT-6.3 Astra as well. I've found that going from great to _exactly what you want_ still takes iterations, time, and taste.

While I am far from a good designer, some of the things I've had to edit for Weeknights are:

- the width of the ingredient cards to make it easier to find the quanity of the ingredient
- the size of the components to fit all on one printable page
- restraint, simplifying everything - removing countless "eyebrow" headers, increasing spacing
- design to look more like a real recipe book

High quality UIs become a [token cache](LINK to Aaron Francis quote tweet) for people to take advantage of. Instead of having to tell your agent what to build, you can leverage what someone else has already built with theirs and not have to spend more tokens doing the same work.

### Consistent

If everything is always generated new with a different message and seed, consistency becomes hard. For a recipe book, it's nice to have a simple familiar layout---the temperature to preheat the oven is always in the same spot.

### Persistent

ChatGPT was able to give us a pretty good meal plan. We printed a physical copy, but then it was lost in the thread. If the thread was deleted, or we switched AI apps, the data would be lost.

> If the thread was deleted, or we switched AI apps, the data would be lost.

A database with an MCP allows you to access the data with any agent you desire and rest assured your data persists.

### Trustworthy

I still don't completely trust my agent to complete high stakes tasks without my review. So I need a UI to easily review the agent's work.

NEED TO EXPAND THIS AND GIVE WEEKNIGHTS EXAMPLE

### Fast

I could type into my agent - "find me something for dinner", or "what recipes have my friends added lately". Or I could just open the [find](https://weeknights.org/find) page and scroll through them instantly. Going to the find page saves me the time of typing or speaking a prompt and waiting for the response.

## ovr v7

[ovr](https://ovrjs.com) is designed to help you easily build applications for both humans and agents to interact with. ovr allows you to write one route handler and have it be served as a form to your users or as a tool to AI agents.

```tsx
import { App, Database, Field, Mcp, Route, Schema, Table } from "ovr";
import { Pool } from "pg";

const staples = new Table(
	"staples",
	{
		id: Schema.string().uuid(),
		// one definition for the column, the form field, and the tool's input
		name: Field.text().max(60).label("Staple"),
	},
	{ default: ["id"] },
);

const database = new Database(new Pool(), [staples]);

const addStaple = Route.post("/staples")
	// describing a route makes it a tool
	.describe("Add a staple to the user's grocery list", { destructive: false })
	.fields({ name: staples.shape.name })
	.use(async (c) => {
		const result = await c.data();
		if (result.issues) return c.reject();

		await database.sql`
			INSERT INTO ${database.staples} ${database.sql.values(database.staples, result.data)}
		`;

		return c.redirect("/staples", 303);
	});

const page = Route.get("/staples").use(() => (
	<main>
		<h1>Staples</h1>
		{/* the same route, as a form */}
		<addStaple.Form />
	</main>
));

const app = new App();

app.use(new Mcp({ name: "Weeknights" }), page, addStaple);
```

A person submits the form on `/staples`, and an agent calls the `post_staples` tool through `/mcp`. Both run the same handler, and the table's column sets the rules for each: the form's label and `maxlength`, the tool's input schema, and the check before the insert.

ovr makes it effortless to consider human and agentic users. You don't have to _remember to add an MCP route_ for every feature you create. You just write once, describe it for agents, and add it as a form for your users.
