export interface FilterablePost {
	title: string;
	tags: string[];
}

// A post shows when it matches the search text (title or tag, a leading "#" is ignored)
// and carries every selected tag.
export function matchesPost({ title, tags }: FilterablePost, query: string, selectedTags: Iterable<string>): boolean {
	const text = query.trim().toLowerCase().replace(/^#/, "");
	const matchesText =
		!text || title.toLowerCase().includes(text) || tags.some((tag) => tag.toLowerCase().includes(text));
	return matchesText && [...selectedTags].every((tag) => tags.includes(tag));
}
