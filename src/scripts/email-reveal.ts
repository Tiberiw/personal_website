type ClassListLike = Pick<DOMTokenList, "toggle">;

export interface EmailRevealOptions {
	openBtn: Pick<Element, "setAttribute">;
	panel: { classList: ClassListLike };
	copyBtn: Pick<HTMLButtonElement, "disabled" | "setAttribute">;
	/** Starts empty; receives the decoded address on the first open. */
	addressEl: { textContent: string | null };
	encodedEmail: string;
	writeToClipboard: (text: string) => Promise<void>;
}

export const encodeEmail = (address: string) => btoa(address);
export const decodeEmail = (encoded: string) => atob(encoded);

export const COPIED_DURATION_MS = 2000;
// Must match the .email-panel close transition in global.css.
export const PANEL_TRANSITION_MS = 200;

export function createEmailReveal({ openBtn, panel, copyBtn, addressEl, encodedEmail, writeToClipboard }: EmailRevealOptions) {
	const emailAddress = decodeEmail(encodedEmail);
	let isOpen = false;
	let isCopied = false;
	let resetTimer: ReturnType<typeof setTimeout> | undefined;

	function setOpen(open: boolean) {
		isOpen = open;
		panel.classList.toggle("is-open", open);
		openBtn.setAttribute("aria-expanded", String(open));
	}

	function setCopied(copied: boolean) {
		isCopied = copied;
		copyBtn.disabled = copied;
		copyBtn.setAttribute("aria-label", copied ? "Copied!" : "Copy email address");
	}

	function open() {
		if (isOpen) return;
		clearTimeout(resetTimer);
		setCopied(false);
		addressEl.textContent = emailAddress;
		setOpen(true);
	}

	function close() {
		setOpen(false);
		// Keep the checkmark until the panel has finished fading out.
		resetTimer = setTimeout(() => setCopied(false), PANEL_TRANSITION_MS);
	}

	async function copy() {
		if (isCopied) return;
		setCopied(true);
		try {
			await writeToClipboard(emailAddress);
		} catch {
			setCopied(false);
			return;
		}
		setTimeout(close, COPIED_DURATION_MS);
	}

	return { open, copy };
}
