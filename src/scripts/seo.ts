/**
 * Clean public path for a page: no `.html`, no `/index`, no trailing slash (except the root).
 * Astro's build reports paths like `/blog.html` or `/index.html`, but the site links to `/blog` and `/`.
 */
export function canonicalPath(pathname: string): string {
	const path = pathname
		.replace(/\.html$/, "")
		.replace(/\/index$/, "/")
		.replace(/\/+$/, "");
	return path === "" ? "/" : path;
}

export interface SitemapEntry {
	url: string;
	lastmod?: Date;
}

const XML_ESCAPES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" };

function escapeXml(value: string): string {
	return value.replace(/[&<>"']/g, (char) => XML_ESCAPES[char]);
}

/** A sitemap.xml document listing the given absolute URLs. */
export function buildSitemap(entries: SitemapEntry[]): string {
	const urls = entries.map(({ url, lastmod }) => {
		const lastmodTag = lastmod ? `<lastmod>${lastmod.toISOString().slice(0, 10)}</lastmod>` : "";
		return `<url><loc>${escapeXml(url)}</loc>${lastmodTag}</url>`;
	});
	return [
		'<?xml version="1.0" encoding="UTF-8"?>',
		'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
		...urls,
		"</urlset>",
		"",
	].join("\n");
}

/**
 * JSON for a `<script type="application/ld+json">` tag.
 * `<` is escaped so text like `</script>` inside a value can't close the tag early.
 */
export function serializeJsonLd(data: object): string {
	return JSON.stringify(data).replace(/</g, "\\u003c");
}
