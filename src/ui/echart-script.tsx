import type { Story } from "@/lib/types";
import { tags } from "client:script/echart";
import { Render } from "ovr";

/**
 * @returns A script tag if the post is within the selected slugs.
 */
export const EChartScript = (props: {
	post: Story;
}): ReturnType<typeof Render.raw> | undefined => {
	if (!props.post.chart) return;

	return Render.raw({ markup: tags });
};
