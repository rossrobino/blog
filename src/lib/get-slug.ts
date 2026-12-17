/** A file whose name starts with `-` is a draft: shown in development, left out of the build. */
export const isDraft = (path: string) => getFilename(path).startsWith("-");

const getFilename = (path: string) => path.split("/").pop() || "";

/** The post's slug, its filename without the extension or a draft's `-`. */
export const getSlug = (path: string) => {
	const slug = getFilename(path).replace(/^-/, "").split(".").at(0);
	if (slug) return slug;

	throw new Error(`No slug found for ${path}`);
};
