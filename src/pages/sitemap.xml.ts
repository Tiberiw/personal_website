import type { APIRoute } from "astro";
import { getPublishedPosts } from "../lib/posts";
import { buildSitemap } from "../scripts/seo";

export const GET: APIRoute = async ({ site }) => {
	const posts = await getPublishedPosts();
	const url = (path: string) => new URL(path, site).href;
	const xml = buildSitemap([
		{ url: url("/") },
		{ url: url("/blog"), lastmod: posts[0]?.data.pubDate },
		...posts.map((post) => ({ url: url(`/blog/${post.id}`), lastmod: post.data.pubDate })),
	]);
	return new Response(xml, { headers: { "Content-Type": "application/xml" } });
};
