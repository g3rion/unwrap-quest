// The opening date as an entry for a calendar (iCalendar, RFC 5545). `url` is the link of the gift, if it has one.
const stamp = (t: number) => new Date(t).toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
const text = (s: string) => s.replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n');
// A line holds 75 bytes at most and goes on in the next one after a space. Nothing is cut in the middle of a character.
const fold = (line: string) => {
  const out: string[] = [];
  let now = '',
    size = 0;
  for (const c of line) {
    const n = new TextEncoder().encode(c).length;
    if (size + n > 74) {
      out.push(now);
      now = ' ';
      size = 1;
    }
    now += c;
    size += n;
  }
  return [...out, now].join('\r\n');
};
export const calendar = ({
  id,
  title,
  at,
  url,
  now = Date.now(),
}: {
  id: string;
  title: string;
  at: number;
  url?: string | null;
  now?: number;
}) =>
  [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Unwrap Quest//EN',
    'BEGIN:VEVENT',
    `UID:${id}@unwrap-quest`,
    `DTSTAMP:${stamp(now)}`,
    `DTSTART:${stamp(at)}`,
    `DTEND:${stamp(at + 30 * 60000)}`,
    `SUMMARY:${text(title)}`,
    ...(url ? [`DESCRIPTION:${text(url)}`, `URL:${url}`] : []),
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${text(title)}`,
    'TRIGGER:PT0S',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ]
    .map(fold)
    .join('\r\n');
