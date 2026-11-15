const FORMATS = {
	short: { year: "numeric", month: "short", day: "2-digit" },
	long: { year: "numeric", month: "long", day: "numeric" },
} satisfies Record<string, Intl.DateTimeFormatOptions>;

export function formatDate(date: Date, style: keyof typeof FORMATS): string {
	return date.toLocaleDateString("en-US", FORMATS[style]);
}
