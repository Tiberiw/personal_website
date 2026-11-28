export interface TextSegment {
	text: string;
	bold?: boolean;
	href?: string;
}

/**
 * Parses the two bits of inline markup the content files use: **bold** and [label](https://url).
 * Anything unmatched (e.g. an unclosed **) stays as literal text.
 */
export function parseInline(text: string): TextSegment[] {
	const segments: TextSegment[] = [];
	const pattern = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
	let last = 0;
	for (const match of text.matchAll(pattern)) {
		if (match.index > last) segments.push({ text: text.slice(last, match.index) });
		segments.push(match[1] !== undefined ? { text: match[1], bold: true } : { text: match[2], href: match[3] });
		last = match.index + match[0].length;
	}
	if (last < text.length) segments.push({ text: text.slice(last) });
	return segments;
}
