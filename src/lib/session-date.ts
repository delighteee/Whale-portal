export type SessionDateProps = { start: string; end?: string; zone: string; dateOnly?: boolean };

export function formatSessionDate({ start, end, zone, dateOnly }: SessionDateProps) {
  const date = new Date(start);
  const formatter = new Intl.DateTimeFormat("en-GB", dateOnly ? {
    timeZone: zone, day: "numeric", month: "short", year: "numeric",
  } : {
    timeZone: zone, weekday: "short", month: "short", day: "numeric",
    hour: "numeric", minute: "2-digit", timeZoneName: "short",
  });
  return end ? formatter.formatRange(date, new Date(end)) : formatter.format(date);
}
