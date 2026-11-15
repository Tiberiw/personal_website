import { test } from "node:test";
import assert from "node:assert/strict";
import { matchesPost } from "./blog-filter.ts";

const post = { title: "How Tokenizers Work in LLMs", tags: ["llm", "nlp"] };

test("an empty query with no selected tags matches everything", () => {
	assert.equal(matchesPost(post, "", []), true);
	assert.equal(matchesPost(post, "   ", new Set()), true);
});

test("the query matches the title, case-insensitively", () => {
	assert.equal(matchesPost(post, "TOKENIZERS", []), true);
	assert.equal(matchesPost(post, "agents", []), false);
});

test("the query matches part of a tag, with or without a leading #", () => {
	assert.equal(matchesPost(post, "nl", []), true);
	assert.equal(matchesPost(post, "#nlp", []), true);
	assert.equal(matchesPost(post, "#rag", []), false);
});

test("every selected tag must be on the post", () => {
	assert.equal(matchesPost(post, "", ["llm"]), true);
	assert.equal(matchesPost(post, "", ["llm", "nlp"]), true);
	assert.equal(matchesPost(post, "", ["llm", "rag"]), false);
});

test("query and selected tags both have to match", () => {
	assert.equal(matchesPost(post, "tokenizers", ["llm"]), true);
	assert.equal(matchesPost(post, "agents", ["llm"]), false);
	assert.equal(matchesPost(post, "tokenizers", ["rag"]), false);
});
