import { parseDate } from "@/lib/format-date";
import { keywords } from "@/lib/get-posts";
import * as info from "@/lib/info";
import { SiteSearch } from "@/ui/site-search";
import type { Route } from "ovr";

const IssueDate = ({ date }: { date: string | undefined }) => {
	const value = date ? parseDate(date) : new Date();

	return (
		<span class="col-start-3 text-end whitespace-nowrap">
			<span class="hidden md:inline">
				{new Intl.DateTimeFormat("en-US", {
					dateStyle: "full",
					timeZone: "America/Detroit",
				}).format(value)}
			</span>
			<span class="hidden sm:inline md:hidden">
				{new Intl.DateTimeFormat("en-US", {
					dateStyle: "long",
					timeZone: "America/Detroit",
				}).format(value)}
			</span>
			<span class="sm:hidden">
				{new Intl.DateTimeFormat("en-US", {
					dateStyle: "medium",
					timeZone: "America/Detroit",
				}).format(value)}
			</span>
		</span>
	);
};

function* Sections({
	current,
	route,
}: {
	current: string | undefined;
	route: Route.Get | undefined;
}) {
	yield (
		<a
			href={route?.url() ?? "/"}
			class="newspaper-section-link shrink-0 uppercase"
			aria-current={current === "all" ? "page" : "false"}
		>
			All
		</a>
	);

	for (const filter of keywords) {
		yield (
			<a
				href={
					route?.url({ search: { filter } }) ??
					`/?filter=${encodeURIComponent(filter)}`
				}
				class="newspaper-section-link shrink-0 uppercase"
				aria-current={filter === current ? "page" : "false"}
			>
				{filter}
			</a>
		);
	}
}

/** Shared newspaper-style site masthead and topic navigation. */
export const Masthead = ({
	compact = false,
	current,
	date,
	joined = false,
	route,
}: {
	compact?: boolean;
	current?: string;
	date?: string;
	joined?: boolean;
	route?: Route.Get;
}) => {
	return (
		<header
			class={`newspaper-double-rule-top cursor-default ${joined ? "" : "mb-6"}`}
		>
			<div
				class={`border-foreground/35 flex items-center justify-between gap-4 py-2 text-xs tracking-[0.16em] whitespace-nowrap uppercase sm:grid sm:grid-cols-[1fr_auto_1fr] ${compact ? "" : "border-b"}`}
			>
				{compact ? (
					// the only link home on a page without the nameplate
					<a
						href={route?.url() ?? "/"}
						class="col-start-1 text-start no-underline"
					>
						{info.title}
					</a>
				) : (
					<span class="col-start-1 text-start">
						<span class="hidden lg:inline">Independent journal </span>
						by <a href={info.homepage}>{info.author}</a>
					</span>
				)}
				<span class="col-start-2 hidden text-center sm:inline">
					{info.location}
				</span>
				<IssueDate date={date} />
			</div>

			{!compact && (
				<h1 class="pt-6 pb-5 text-center text-3xl font-black sm:text-4xl md:pt-8 md:pb-6 lg:text-6xl">
					{info.title}
				</h1>
			)}

			{!compact && (
				<div class="border-foreground/35 flex items-center gap-4 border-t py-1.5">
					<nav
						class="newspaper-sections -ms-2 min-w-0 flex-1 overflow-x-auto"
						aria-label="Filter posts by topic"
					>
						<div class="flex w-max items-center gap-2">
							<Sections current={current} route={route} />
						</div>
					</nav>
					<div class="shrink-0">
						<SiteSearch />
					</div>
				</div>
			)}
			<div
				class={
					compact
						? "border-foreground border-b"
						: "newspaper-double-rule-bottom newspaper-double-rule-inverted"
				}
				aria-hidden="true"
			></div>
		</header>
	);
};
