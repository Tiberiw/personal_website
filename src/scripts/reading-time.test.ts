import { test } from "node:test";
import assert from "node:assert/strict";
import { readingTime } from "./reading-time.ts";

const words = (count: number) => Array(count).fill("word").join(" ");

test("an empty body still reads as 1 minute", () => {
	assert.equal(readingTime(""), 1);
});

test("short posts round up to 1 minute", () => {
	assert.equal(readingTime(words(50)), 1);
});

test("rounds to the nearest minute at 200 words per minute", () => {
	assert.equal(readingTime(words(500)), 3);
	assert.equal(readingTime(words(449)), 2);
});

test("any whitespace separates words", () => {
	assert.equal(readingTime(`${words(200)}\n\n\t${words(200)}`), 2);
});
