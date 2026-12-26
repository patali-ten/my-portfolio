// Date ranges from content/portfolio.ts ("Mar 2025 – Jul 2026", "2024 – Present", "Dec 2026 - Present"),
// parsed for the journey's time strip and durations. Month names may be short or long; the separator may be
// an en dash, em dash, hyphen or "to". "Present", "Now" and "Current" mean today.

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

type Point = { year: number; month: number | null; present: boolean };

export type Range = {
  start: Date;          // first day of the start month (or 1 January for a bare year)
  end: Date;            // last day of the end month, 31 December for a bare year, or today for "Present"
  startYear: number;
  present: boolean;
  months: number | null; // months covered, counting both ends (Mar–Jul = 5); null when a side is a bare year
};

function point(raw: string, now: Date): Point | null {
  const s = raw.trim().toLowerCase();
  if (/^(present|now|current)$/.test(s)) return { year: now.getFullYear(), month: now.getMonth(), present: true };
  const m = s.match(/^(?:([a-z]+)\.?\s+)?(\d{4})$/);
  if (!m) return null;
  const month = m[1] ? MONTHS.indexOf(m[1].slice(0, 3)) : null;
  if (month === -1) return null;
  return { year: Number(m[2]), month, present: false };
}

export function parseRange(when: string, now: Date): Range | null {
  const [a, b = a] = when.split(/\s+(?:–|—|-|to)\s+/);
  const s = point(a, now), e = point(b, now);
  if (!s || !e) return null;
  const start = new Date(s.year, s.month ?? 0, 1);
  const end = e.present ? now : e.month === null ? new Date(e.year, 11, 31) : new Date(e.year, e.month + 1, 0);
  const months = s.month !== null && e.month !== null ? (e.year - s.year) * 12 + (e.month - s.month) + 1 : null;
  return { start, end, startYear: s.year, present: e.present, months: months !== null && months > 0 ? months : null };
}

/** "1 yr 5 mos", "8 mos", "2 yrs", "1 mo" */
export function duration(months: number): string {
  const y = Math.floor(months / 12), m = months % 12;
  const yr = y ? `${y} yr${y === 1 ? "" : "s"}` : "";
  const mo = m ? `${m} mo${m === 1 ? "" : "s"}` : "";
  return [yr, mo].filter(Boolean).join(" ");
}
