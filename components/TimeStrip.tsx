"use client";

// The timeline at the top of "Journey so far": every dated entry as a labelled pill on a year axis
// (1 Jan 2020, or the earliest start, to the end of the month six months after today), one lane per kind: education on top, then leadership, then experience.
// The open tab's pills are solid plum; the rest are a soft plum tint. A dashed line marks today.
// Once the section first scrolls into view (`seen`), the pills grow in from their left edge in date order.
// Hover or focus a pill for its details and to light its entry; click it to open its tab and go to that entry.
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { parseRange } from "./journeyDates";

export type StripEntry = {
  key: string; tab: string; tabLabel: string; role: string; organisation: string; when: string;
  label: string; logo?: string; logoDark?: string;
};

// lanes from top to bottom; kinds not listed go underneath, in the order they first appear
const LANE_ORDER = ["education", "leadership", "experience"];
const LANE = 26, GAP = 8;

const span = (s: string) => s.replace(/\s+(?:–|—|-|to)\s+/, " – ");

type Fit = "in" | "right" | "left" | "none";

export default function TimeStrip({ entries, active, now, seen, lit, onLight, onSelect }: {
  entries: StripEntry[];
  active: string;
  now: Date;
  seen: boolean;
  lit: string | null;                       // the entry hovered or focused in the content, if any
  onLight: (key: string | null) => void;    // a pill hovered or focused: light its entry
  onSelect: (tab: string, key: string) => void;
}) {
  const lanesRef = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState<Record<string, Fit>>({});

  const dated = entries
    .map((e) => ({ ...e, r: parseRange(e.when, now) }))
    .filter((e): e is StripEntry & { r: NonNullable<ReturnType<typeof parseRange>> } => e.r !== null)
    .sort((a, b) => +a.r.start - +b.r.start);

  const first = Math.min(2020, ...dated.map((e) => e.r.startYear));
  // the axis ends about six months past today, rounded to the end of that month, so "Today" and the newest pill
  // have room on the right; worked out at load time like "Present"
  const end = new Date(now.getFullYear(), now.getMonth() + 7, 1);
  const from = +new Date(first, 0, 1), to = +end;
  const pct = (d: Date) => Math.max(0, Math.min(100, ((+d - from) / (to - from)) * 100));

  // one group of lanes per kind, in LANE_ORDER; inside a kind, a pill takes the first lane free at its start
  const kinds = [...LANE_ORDER.filter((k) => dated.some((e) => e.tab === k)), ...new Set(dated.map((e) => e.tab).filter((k) => !LANE_ORDER.includes(k)))];
  let laneCount = 0;
  const laneOf = new Map<string, number>();
  for (const k of kinds) {
    const ends: number[] = [];
    for (const e of dated.filter((d) => d.tab === k)) {
      let i = ends.findIndex((end) => end < +e.r.start);
      if (i < 0) i = ends.length;
      ends[i] = +e.r.end;
      laneOf.set(e.key, laneCount + i);
    }
    laneCount += ends.length;
  }
  const pills = dated.map((e, order) => {
    const x = pct(e.r.start), w = pct(e.r.end) - x;
    const mid = x + w / 2;
    return { ...e, order, lane: laneOf.get(e.key) ?? 0, x, w, anchor: mid < 22 ? "start" : mid > 78 ? "end" : "mid" };
  });
  const today = pct(now);

  // where each label goes: inside its pill if it fits, otherwise beside it on whichever side has room in its lane,
  // otherwise nowhere (the pill keeps its tooltip and its full name for screen readers)
  useLayoutEffect(() => {
    const box = lanesRef.current;
    if (!box) return;
    const measure = () => {
      const W = box.clientWidth;
      const geo = [...box.querySelectorAll<HTMLElement>(".j-pill")].map((el) => ({
        key: el.dataset.key!, lane: Number(el.dataset.lane), left: el.offsetLeft, right: el.offsetLeft + el.offsetWidth,
        width: el.offsetWidth, label: el.querySelector<HTMLElement>(".j-pill-label")?.scrollWidth ?? 0,
      }));
      const next: Record<string, Fit> = {};
      for (const g of geo) {
        const same = geo.filter((o) => o.lane === g.lane && o.key !== g.key);
        const roomRight = Math.min(W, ...same.filter((o) => o.left >= g.right).map((o) => o.left)) - g.right;
        const roomLeft = g.left - Math.max(0, ...same.filter((o) => o.right <= g.left).map((o) => o.right));
        next[g.key] = g.label + 16 <= g.width ? "in" : roomRight >= g.label + 10 ? "right" : roomLeft >= g.label + 10 ? "left" : "none";
      }
      setFit((old) => (Object.keys(next).every((k) => old[k] === next[k]) ? old : next));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(box);
    return () => ro.disconnect();
  }, [entries, now]);

  // one shine across the open tab's pills once they have grown in, then never again
  const growMs = pills.length * 120 + 600;
  const [shine, setShine] = useState(false);
  useEffect(() => {
    if (!seen) return;
    setShine(true);
    const t = window.setTimeout(() => setShine(false), growMs + 800);
    return () => clearTimeout(t);
  }, [seen, growMs]);

  if (!dated.length) return null;
  // each year's label sits in the middle of the part of that year on the axis, and only when at least half of the
  // year is shown; faint ticks mark the 1 January boundaries in between
  const lastYear = end.getFullYear() - (end.getMonth() === 0 ? 1 : 0);
  const years = Array.from({ length: lastYear - first + 1 }, (_, i) => first + i).flatMap((y) => {
    const a = Math.max(from, +new Date(y, 0, 1)), b = Math.min(to, +new Date(y + 1, 0, 1));
    const full = +new Date(y + 1, 0, 1) - +new Date(y, 0, 1);
    return (b - a) / full >= 0.5 ? [{ y, mid: (((a + b) / 2 - from) / (to - from)) * 100 }] : [];
  });
  const ticks = Array.from({ length: lastYear - first }, (_, i) => pct(new Date(first + i + 1, 0, 1))).filter((x) => x > 0 && x < 100);

  return (
    <div
      className={["j-strip", seen && "in", shine && "shine"].filter(Boolean).join(" ")}
      role="group"
      aria-label="Timeline of the journey"
      style={{ "--today-delay": `${growMs}ms` } as CSSProperties}
    >
      <div
        className="j-lanes"
        ref={lanesRef}
        style={{ height: laneCount * LANE + (laneCount - 1) * GAP } as CSSProperties}
      >
        <span className="j-today" style={{ left: `${today}%` }} data-anchor={today > 85 ? "end" : "mid"} aria-hidden="true">
          <span className="j-today-label">Today</span>
        </span>
        {pills.map((p) => {
          const f = fit[p.key] ?? "in";
          const cls = ["j-pill", p.tab === active && "on", lit === p.key && "lit", `fit-${f}`].filter(Boolean).join(" ");
          return (
            <button
              key={p.key}
              type="button"
              className={cls}
              data-key={p.key}
              data-kind={p.tab}
              data-lane={p.lane}
              data-anchor={p.anchor}
              style={{ left: `${p.x}%`, width: `${p.w}%`, top: p.lane * (LANE + GAP), "--order": p.order } as CSSProperties}
              aria-label={`${p.role}, ${p.organisation}, ${span(p.when)}. Show in ${p.tabLabel}`}
              onClick={() => onSelect(p.tab, p.key)}
              onMouseEnter={() => onLight(p.key)}
              onMouseLeave={() => onLight(null)}
              onFocus={() => onLight(p.key)}
              onBlur={() => onLight(null)}
            >
              <span className="j-pill-bg" aria-hidden="true" />
              <span className="j-pill-label" aria-hidden="true">
                {p.logo && (
                  <span className="j-pill-logo">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img className={p.logoDark ? "icon-light" : undefined} src={p.logo} alt="" width={14} height={14} loading="lazy" decoding="async" />
                    {p.logoDark && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img className="icon-dark" src={p.logoDark} alt="" width={14} height={14} loading="lazy" decoding="async" />
                    )}
                  </span>
                )}
                {p.label}
              </span>
              <span className="j-tip" aria-hidden="true">{`${p.role} · ${p.organisation} · ${span(p.when)}`}</span>
            </button>
          );
        })}
      </div>
      <div className="j-axis" aria-hidden="true">
        {ticks.map((x) => (
          <span key={x} className="j-tick" style={{ left: `${x}%` }} />
        ))}
        {years.map(({ y, mid }) => (
          <span key={y} className="j-year" style={{ left: `${mid}%` }} data-odd={(y - first) % 2 === 1 ? "" : undefined}>
            {y}
          </span>
        ))}
      </div>
    </div>
  );
}
