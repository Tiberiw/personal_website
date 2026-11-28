import { test } from "node:test";
import assert from "node:assert/strict";
import { parseInline } from "./inline-markup.ts";

test("plain text is one plain segment", () => {
	assert.deepEqual(parseInline("no markup here"), [{ text: "no markup here" }]);
});

test("marks **wrapped** parts as bold and keeps the text around them", () => {
	assert.deepEqual(parseInline("detects 14 pathologies (**95%** mAP@50)."), [
		{ text: "detects 14 pathologies (" },
		{ text: "95%", bold: true },
		{ text: " mAP@50)." },
	]);
});

test("turns [label](url) into a link segment", () => {
	assert.deepEqual(parseInline("Worked on [TreasurUp](https://treasurup.com/)'s platform."), [
		{ text: "Worked on " },
		{ text: "TreasurUp", href: "https://treasurup.com/" },
		{ text: "'s platform." },
	]);
});

test("bold and links together, at the very start and end", () => {
	assert.deepEqual(parseInline("**a** b [c](https://c.dev)"), [
		{ text: "a", bold: true },
		{ text: " b " },
		{ text: "c", href: "https://c.dev" },
	]);
});

test("unclosed ** and brackets without a url stay literal", () => {
	assert.deepEqual(parseInline("5 ** 2 [not a link]"), [{ text: "5 ** 2 [not a link]" }]);
});

test("empty string gives no segments", () => {
	assert.deepEqual(parseInline(""), []);
});
