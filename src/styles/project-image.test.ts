import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const SHAPE_PROPERTIES = ["aspect-ratio", "height", "min-height", "max-height", "block-size", "min-block-size", "max-block-size"];

const css = readFileSync(new URL("./global.css", import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

// Innermost `selector { declarations }` blocks, including those nested in @media.
const projectImageRules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
	.map(([, selector, body]) => ({
		selector: selector.trim(),
		declarations: new Map(
			body
				.split(";")
				.map((declaration) => declaration.split(":").map((part) => part.trim()))
				.filter(([property, value]) => property && value)
				.map(([property, value]) => [property, value.replace(/\s+/g, "")]),
		),
	}))
	.filter(({ selector }) => /\.project-image(?![\w-])/.test(selector));

test("the base .project-image rule locks every project image to 16:9", () => {
	const base = projectImageRules.find(({ selector }) => selector === ".project-image");

	assert.ok(base, "missing the base .project-image rule");
	assert.equal(base.declarations.get("aspect-ratio"), "16/9");
	assert.equal(base.declarations.get("height"), "auto");
});

test("no other rule changes the project image's ratio or height in any layout", () => {
	for (const { selector, declarations } of projectImageRules) {
		if (selector === ".project-image") continue;
		for (const property of SHAPE_PROPERTIES) {
			assert.ok(!declarations.has(property), `"${selector}" sets ${property}, which can break the 16:9 ratio`);
		}
	}
});
