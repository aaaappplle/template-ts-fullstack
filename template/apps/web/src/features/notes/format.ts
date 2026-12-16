/** Formats a note's ISO timestamp as a short date, such as "3 Feb 2026". */
export function formatNoteDate(iso: string, locale = "en-GB"): string {
  return new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(iso));
}
