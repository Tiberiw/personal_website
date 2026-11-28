import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { COPIED_DURATION_MS, PANEL_TRANSITION_MS, createEmailReveal, decodeEmail, encodeEmail } from "./email-reveal.ts";
import { EMAIL_ENCODED } from "../consts.ts";

const EMAIL = "someone@example.com";

const CLOSED_IDLE = { open: false, copied: false };
const OPEN_IDLE = { open: true, copied: false };
const OPEN_COPIED = { open: true, copied: true };
const CLOSING_COPIED = { open: false, copied: true };

function fakeElement() {
	const classes = new Set<string>();
	const attributes = new Map<string, string>();
	return {
		disabled: false,
		attributes,
		classList: {
			toggle(token: string, force: boolean) {
				if (force) classes.add(token);
				else classes.delete(token);
				return force;
			},
			contains: (token: string) => classes.has(token),
		},
		setAttribute: (name: string, value: string) => void attributes.set(name, value),
	};
}

function deferredClipboard() {
	const pending: Array<() => void> = [];
	return {
		write: () => new Promise<void>((resolve) => pending.push(resolve)),
		resolveNext: () => pending.shift()?.(),
	};
}

function setup(t: TestContext, writeToClipboard: (text: string) => Promise<void> = async () => {}) {
	t.mock.timers.enable({ apis: ["setTimeout"] });

	const openBtn = fakeElement();
	const panel = fakeElement();
	const copyBtn = fakeElement();
	const addressEl = { textContent: "" };
	const writes: string[] = [];

	const reveal = createEmailReveal({
		openBtn,
		panel,
		copyBtn,
		addressEl,
		encodedEmail: encodeEmail(EMAIL),
		writeToClipboard: (text) => {
			writes.push(text);
			return writeToClipboard(text);
		},
	});

	return {
		reveal,
		writes,
		addressEl,
		tick: (ms: number) => t.mock.timers.tick(ms),
		state: () => ({ open: panel.classList.contains("is-open"), copied: copyBtn.disabled }),
		aria: () => ({
			expanded: openBtn.attributes.get("aria-expanded"),
			label: copyBtn.attributes.get("aria-label"),
		}),
	};
}

// The page ships only the encoded address, so harvesters scanning the source for name@domain find nothing.
test("the site's encoded email has no @ and decodes to an email address", () => {
	assert.doesNotMatch(EMAIL_ENCODED, /@/);
	assert.match(decodeEmail(EMAIL_ENCODED), /^[^@\s]+@[^@\s]+\.[a-z]+$/);
});

test("decodeEmail reverses encodeEmail", () => {
	assert.equal(decodeEmail(encodeEmail(EMAIL)), EMAIL);
});

test("the address stays out of the page until the email button is pressed", (t) => {
	const { reveal, addressEl } = setup(t);
	assert.equal(addressEl.textContent, "");

	reveal.open();

	assert.equal(addressEl.textContent, EMAIL);
});

test("the email button opens the panel, and pressing it again while open does nothing", (t) => {
	const { reveal, tick, state, aria } = setup(t);
	assert.deepEqual(state(), CLOSED_IDLE);

	reveal.open();
	reveal.open();
	tick(COPIED_DURATION_MS + PANEL_TRANSITION_MS);

	assert.deepEqual(state(), OPEN_IDLE);
	assert.equal(aria().expanded, "true");
});

test("pressing the email button while copied does not close the panel or reset the checkmark", async (t) => {
	const { reveal, state } = setup(t);
	reveal.open();
	await reveal.copy();

	reveal.open();

	assert.deepEqual(state(), OPEN_COPIED);
});

test("copy writes the email once, even when clicked repeatedly before the write resolves", async (t) => {
	const { reveal, writes, state, aria } = setup(t);
	reveal.open();

	await Promise.all([reveal.copy(), reveal.copy()]);
	await reveal.copy();

	assert.deepEqual(writes, [EMAIL]);
	assert.deepEqual(state(), OPEN_COPIED);
	assert.equal(aria().label, "Copied!");
});

test("after copying, the panel closes and the checkmark stays until the close transition ends", async (t) => {
	const { reveal, tick, state, aria } = setup(t);
	reveal.open();
	await reveal.copy();

	tick(COPIED_DURATION_MS - 1);
	assert.deepEqual(state(), OPEN_COPIED);

	tick(1);
	assert.deepEqual(state(), CLOSING_COPIED);
	assert.equal(aria().expanded, "false");

	tick(PANEL_TRANSITION_MS - 1);
	assert.deepEqual(state(), CLOSING_COPIED);

	tick(1);
	assert.deepEqual(state(), CLOSED_IDLE);
	assert.equal(aria().label, "Copy email address");
});

test("reopening during the close transition resets immediately, and the leftover reset cannot clear a new copy", async (t) => {
	const clipboard = deferredClipboard();
	const { reveal, tick, state } = setup(t, clipboard.write);
	reveal.open();
	const firstCopy = reveal.copy();
	clipboard.resolveNext();
	await firstCopy;
	tick(COPIED_DURATION_MS);

	reveal.open();
	assert.deepEqual(state(), OPEN_IDLE);

	const secondCopy = reveal.copy();
	tick(PANEL_TRANSITION_MS);
	assert.deepEqual(state(), OPEN_COPIED);

	clipboard.resolveNext();
	await secondCopy;
	assert.deepEqual(state(), OPEN_COPIED);
});

test("a failed clipboard write restores the idle state and keeps the panel open", async (t) => {
	const { reveal, tick, state } = setup(t, async () => {
		throw new Error("clipboard unavailable");
	});
	reveal.open();

	await reveal.copy();
	tick(COPIED_DURATION_MS + PANEL_TRANSITION_MS);

	assert.deepEqual(state(), OPEN_IDLE);
});
