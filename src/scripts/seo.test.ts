import { test } from "node:test";
import assert from "node:assert/strict";
import { buildSitemap, canonicalPath, serializeJsonLd } from "./seo.ts";

test("canonicalPath turns build paths into the paths the site links to", () => {
	assert.equal(canonicalPath("/index.html"), "/");
	assert.equal(canonicalPath("/"), "/");
	assert.equal(canonicalPath("/blog.html"), "/blog");
	assert.equal(canonicalPath("/blog/"), "/blog");
	assert.equal(canonicalPath("/blog"), "/blog");
	assert.equal(canonicalPath("/blog/index.html"), "/blog");
	assert.equal(canonicalPath("/blog/how-llm-tokenizers-work.html"), "/blog/how-llm-tokenizers-work");
});

test("buildSitemap lists every URL and adds lastmod only when given", () => {
	const xml = buildSitemap([
		{ url: "https://tiberiu.ai/" },
		{ url: "https://tiberiu.ai/blog/post", lastmod: new Date("2026-09-28T00:00:00Z") },
	]);
	assert.match(xml, /^<\?xml version="1.0" encoding="UTF-8"\?>/);
	assert.match(xml, /<url><loc>https:\/\/tiberiu.ai\/<\/loc><\/url>/);
	assert.match(xml, /<url><loc>https:\/\/tiberiu.ai\/blog\/post<\/loc><lastmod>2026-09-28<\/lastmod><\/url>/);
});

test("buildSitemap escapes XML characters in URLs", () => {
	const xml = buildSitemap([{ url: "https://tiberiu.ai/blog?a=1&b=2" }]);
	assert.match(xml, /<loc>https:\/\/tiberiu.ai\/blog\?a=1&amp;b=2<\/loc>/);
});

test("serializeJsonLd escapes < so a value can't close the script tag", () => {
	const json = serializeJsonLd({ headline: "</script><b>hi" });
	assert.ok(!json.includes("<"));
	assert.deepEqual(JSON.parse(json), { headline: "</script><b>hi" });
});
