import { test } from "node:test";
import assert from "node:assert/strict";
import { formatDate } from "./format-date.ts";

// Built from local parts so the result doesn't depend on the machine's timezone.
const date = new Date(2026, 8, 5);

test("short style abbreviates the month and pads the day (blog list)", () => {
	assert.equal(formatDate(date, "short"), "Sep 05, 2026");
});

test("long style spells out the month (blog post)", () => {
	assert.equal(formatDate(date, "long"), "September 5, 2026");
});
