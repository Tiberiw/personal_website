import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("./global.css", import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

// Rules outside any @media block: the phone layout.
const phoneCss = css.replace(/@media[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, "");

function phoneDeclaration(selector: string, property: string): string | undefined {
	for (const [, ruleSelector, body] of phoneCss.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
		if (ruleSelector.trim() !== selector) continue;
		const match = body.match(new RegExp(`(?:^|;)\\s*${property}\\s*:([^;]+)`));
		if (match) return match[1].trim();
	}
}

// iOS Safari recalculates viewport-height units while its toolbars collapse on scroll,
// so anything sized from them on phones resizes as the user scrolls.
test("the hero photo has a fixed size on phones, not one based on screen height", () => {
	const width = phoneDeclaration(".hero-photo-col", "width");
	assert.ok(width, "missing the .hero-photo-col width");
	assert.doesNotMatch(width, /vh/);
});

test("no layout depends on a screen-height media query", () => {
	assert.doesNotMatch(css, /@media[^{]*height/);
});

test("on phones the hero email panel takes space instead of floating over the photo", () => {
	assert.notEqual(phoneDeclaration(".hero-info .email-panel", "position"), "absolute");
});

// Vertically centered content would move up when the email panel opens, and would jump
// if the screen height changes while scrolling.
test("on phones the hero content starts at the top instead of being vertically centered", () => {
	assert.equal(phoneDeclaration(".hero", "align-items"), "flex-start");
});
