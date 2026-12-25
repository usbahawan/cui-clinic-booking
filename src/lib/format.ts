// Dates are plain YYYY-MM-DD strings, so they are read and printed in UTC to stay the same everywhere.
const format = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-GB", { ...options, timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));

export const shortDate = (date: string) => format(date, { weekday: "short", day: "numeric", month: "short" });
export const longDate = (date: string) => format(date, { weekday: "long", day: "numeric", month: "long" });
