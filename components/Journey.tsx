"use client";

// "Journey so far": a tab per part of the path (experience, leadership, education, certifications, highlights).
// Desktop: a vertical rail of tabs beside the panel. Phones and tablets: one scrolling row of tabs above it.
// One indicator slides to the chosen tab. Only the chosen panel is shown, at its own height; on a tab change the box
// eases from the old height to the new one (300ms, instant under reduced motion), so there is no empty gap and no jump.
// Without scripts (no html.js) every panel shows, one after another, under its own name.
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { achievements, certifications, journeyTabs, timeline, writing } from "@/content/portfolio";
import TimeStrip, { type StripEntry } from "./TimeStrip";
import { duration, parseRange } from "./journeyDates";

type TabId = (typeof journeyTabs)[number]["id"];

const points = (s: string) => s.split(/\s+·\s+/).filter(Boolean);
// every date range reads "Mar 2025 – Jul 2026": an en dash with a space each side, whatever the data used
const span = (s: string) => s.replace(/\s+(?:–|—|-|to)\s+/, " – ");

const filled: Record<TabId, boolean> = {
  experience: timeline.some((t) => t.type === "experience"),
  leadership: timeline.some((t) => t.type === "leadership"),
  education: timeline.some((t) => t.type === "education"),
  certifications: certifications.length > 0,
  highlights: achievements.length + writing.length > 0,
};
const tabs = journeyTabs.filter((t) => filled[t.id]);
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const tabLabel = (id: string) => journeyTabs.find((t) => t.id === id)?.label ?? id;

const entryKey = (t: { role: string; organisation: string }) => `${t.role}|${t.organisation}`;

// every dated entry, for the time strip (certifications and highlights carry no dates)
const stripEntries: StripEntry[] = timeline.map((t) => ({
  key: entryKey(t), tab: t.type, tabLabel: tabLabel(t.type), role: t.role, organisation: t.organisation, when: t.when,
  label: t.shortLabel ?? t.organisation, logo: t.logo, logoDark: t.logoDark,
}));

/** links an entry in the content with its pill on the time strip: hover or focus one, the other lights up */
type Link = { lit: string | null; light: (key: string | null) => void };

/** each line of a panel fades up in turn: --i is its place in that order */
function stagger() {
  let n = 0;
  return () => ({ className: "j-anim", style: { "--i": n++ } as CSSProperties });
}

// a plain function, not a component: it must run inside the panel render so the stagger order follows reading order
function renderPoints(text: string, anim: ReturnType<typeof stagger>) {
  const list = points(text);
  if (!list.length) return null;
  return (
    <ul className="j-points">
      {list.map((p) => <li key={p} {...anim()}>{p}</li>)}
    </ul>
  );
}

function Panel({ id, now, link }: { id: TabId; now: Date; link: Link }) {
  const anim = stagger();

  if (id === "certifications") {
    return (
      <ul className="wins certs">
        {certifications.map((c) => {
          const a = anim();
          return (
            <li key={`${c.issuer}|${c.title}`} className={`cert ${a.className}`} style={a.style}>
              {c.icon ? (
                <span className="cert-logo" aria-hidden="true">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img className={c.iconDark ? "icon-light" : undefined} src={c.icon} alt="" width={20} height={20} loading="lazy" />
                  {c.iconDark && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img className="icon-dark" src={c.iconDark} alt="" width={20} height={20} loading="lazy" />
                  )}
                </span>
              ) : (
                <span className="cert-logo empty" aria-hidden="true" />
              )}
              <div className="cert-text">
                <strong>
                  {c.link ? <a href={c.link}>{c.title}</a> : c.title}
                  {c.status === "in-progress" && <span className="badge">In progress</span>}
                </strong>
                <span>{c.issuer}</span>
                {c.items && (
                  <ul className="cert-items">
                    {c.items.map((m) => <li key={m}>{m}</li>)}
                  </ul>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    );
  }

  if (id === "highlights") {
    return (
      <ul className="j-list">
        {achievements.map((a) => (
          <li key={a.title} className="j-entry">
            <h3 {...anim()}>{a.link ? <a href={a.link}>{a.title}</a> : a.title}</h3>
            {renderPoints(a.detail, anim)}
          </li>
        ))}
        {writing.map((w) => (
          <li key={w.link} className="j-entry">
            <h3 {...anim()}><a href={w.link}>{w.title}</a></h3>
            {renderPoints(w.blurb, anim)}
          </li>
        ))}
      </ul>
    );
  }

  return (
    <ul className="j-list">
      {timeline.filter((t) => t.type === id).map((t) => (
        <li
          key={entryKey(t)}
          id={`jentry-${slug(entryKey(t))}`}
          data-kind={t.type}
          className={["j-entry", t.logo && "has-logo", link.lit === entryKey(t) && "lit"].filter(Boolean).join(" ")}
          tabIndex={-1}
          onMouseEnter={() => link.light(entryKey(t))}
          onMouseLeave={() => link.light(null)}
          onFocus={() => link.light(entryKey(t))}
          onBlur={() => link.light(null)}
        >
          {t.logo && (() => {
            const a = anim();
            // the organisation is named in the text beside it, so the logo is decoration for screen readers
            return (
              <span className={`j-logo${t.logoFill ? " fill" : ""} ${a.className}`} style={a.style} aria-hidden="true">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className={t.logoDark ? "icon-light" : undefined} src={t.logo} alt="" width={32} height={24} loading="lazy" decoding="async" />
                {t.logoDark && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className="icon-dark" src={t.logoDark} alt="" width={32} height={24} loading="lazy" decoding="async" />
                )}
              </span>
            );
          })()}
          <div className="j-body">
            {/* role, then organisation, then dates: three lines, no "@" */}
            <h3 {...anim()}>{t.role}</h3>
            <p {...anim()}><span className="j-org">{t.organisation}</span></p>
            <p {...anim()}><When when={t.when} now={now} /></p>
            {renderPoints(t.detail, anim)}
          </div>
        </li>
      ))}
    </ul>
  );
}

/** the date range, its length ("1 yr 5 mos", only when both ends name a month) and a "Now" badge for "Present" */
function When({ when, now }: { when: string; now: Date }) {
  const r = parseRange(when, now);
  return (
    <span className="j-when">
      {span(when)}
      {r?.months ? <span className="j-dur"> · {duration(r.months)}</span> : null}
      {r?.present && (
        <span className="j-now">
          <span className="j-now-dot" aria-hidden="true" />
          Now
        </span>
      )}
    </span>
  );
}

// builtAt: when the page was generated. The first render uses it so the browser matches the prebuilt HTML;
// right after, "now" becomes today, so "Present" bars and durations stay current long after the build.
export default function Journey({ builtAt }: { builtAt: number }) {
  const [active, setActive] = useState<TabId>(tabs[0]?.id ?? "experience");
  const [now, setNow] = useState(() => new Date(builtAt));
  useEffect(() => setNow(new Date()), []);
  const [lit, setLit] = useState<string | null>(null);
  const link: Link = { lit, light: setLit };
  // the first time the section scrolls into view: the strip's pills grow in and the "Now" dots pulse three times
  const [seen, setSeen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const row = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);

  // tab focus rings only after real keyboard use: some browsers match :focus-visible on a mouse click, or when a
  // pill click moves focus to its tab, so the row carries data-kbd while the last input was a key, not a pointer
  useEffect(() => {
    const list = row.current;
    if (!list) return;
    const key = (e: globalThis.KeyboardEvent) => { if (!e.metaKey && !e.ctrlKey && !e.altKey) list.dataset.kbd = ""; };
    const point = () => { delete list.dataset.kbd; };
    document.addEventListener("keydown", key, true);
    document.addEventListener("pointerdown", point, true);
    return () => { document.removeEventListener("keydown", key, true); document.removeEventListener("pointerdown", point, true); };
  }, []);

  // slide the one indicator to the chosen tab: down the rail on desktop, along the row on phones
  useLayoutEffect(() => {
    const list = row.current, ind = bar.current;
    if (!list || !ind) return;
    const place = () => {
      const tab = list.querySelector<HTMLElement>(`#jtab-${active}`);
      if (!tab) return;
      const across = getComputedStyle(list).flexDirection === "row";
      list.dataset.axis = across ? "x" : "y";
      ind.style.transform = across
        ? `translateX(${tab.offsetLeft}px) scaleX(${tab.offsetWidth})`
        : `translateY(${tab.offsetTop}px) scaleY(${tab.offsetHeight})`;
    };
    place();
    // first placement lands without sliding; after that the transform transitions
    const raf = requestAnimationFrame(() => ind.classList.add("ready"));
    const ro = new ResizeObserver(place); // window resize, the rail turning into a row, fonts loading
    ro.observe(list);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, [active]);

  // the panel box: on a tab change it eases from the old panel's height to the new one's
  const panels = useRef<HTMLDivElement>(null);
  const fromH = useRef<number | null>(null);
  useLayoutEffect(() => {
    const el = panels.current, from = fromH.current;
    fromH.current = null;
    if (!el || from === null || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const to = el.offsetHeight; // the new panel's natural height, before anything is painted
    if (Math.abs(to - from) < 1) return;
    el.style.height = `${from}px`;
    el.classList.add("sizing");
    void el.offsetHeight; // commit the start height so the change below transitions
    el.style.height = `${to}px`;
    const done = (e?: TransitionEvent) => {
      if (e && (e.target !== el || e.propertyName !== "height")) return;
      el.style.height = "";
      el.classList.remove("sizing");
      el.removeEventListener("transitionend", done);
      clearTimeout(t);
    };
    const t = window.setTimeout(done, 450); // in case transitionend never comes
    el.addEventListener("transitionend", done);
    return () => done(); // a new tab mid-way: the next run starts from the height on screen
  }, [active]);

  const select = (id: TabId, focus = false) => {
    if (id !== active && panels.current) fromH.current = panels.current.offsetHeight;
    setActive(id);
    const list = row.current;
    const el = list?.querySelector<HTMLButtonElement>(`#jtab-${id}`);
    if (!el || !list) return;
    if (focus) el.focus({ preventScroll: true });
    // phones: bring the chosen tab into the scrolling row without moving the page
    if (list.scrollWidth > list.clientWidth) {
      const left = el.offsetLeft - (list.clientWidth - el.offsetWidth) / 2;
      list.scrollTo({ left, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    }
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = tabs.findIndex((t) => t.id === active);
    const next =
      e.key === "ArrowDown" || e.key === "ArrowRight" ? (i + 1) % tabs.length
      : e.key === "ArrowUp" || e.key === "ArrowLeft" ? (i - 1 + tabs.length) % tabs.length
      : e.key === "Home" ? 0
      : e.key === "End" ? tabs.length - 1
      : -1;
    if (next < 0) return;
    e.preventDefault();
    select(tabs[next].id, true);
  };

  return (
    <div className={seen ? "journey seen" : "journey"} ref={root}>
      <div className="j-tabs" role="tablist" aria-label="Journey so far" ref={row} onKeyDown={onKey}>
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`jtab-${t.id}`}
            aria-selected={t.id === active}
            aria-controls={`jpanel-${t.id}`}
            tabIndex={t.id === active ? 0 : -1}
            className="j-tab"
            data-kind={t.id}
            onClick={() => select(t.id)}
          >
            {t.label}
          </button>
        ))}
        <span className="j-indicator" ref={bar} data-kind={active} aria-hidden="true" />
      </div>
      <div className="j-main">
      <TimeStrip
        entries={stripEntries}
        active={active}
        now={now}
        seen={seen}
        lit={lit}
        onLight={setLit}
        onSelect={(tab, key) => {
          select(tab as TabId);
          // once the tab has rendered, bring its entry into view and move focus there
          requestAnimationFrame(() => requestAnimationFrame(() => {
            const el = document.getElementById(`jentry-${slug(key)}`);
            if (!el) return;
            el.focus({ preventScroll: true });
            el.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
          }));
        }}
      />
      <div className="j-panels" ref={panels}>
        {tabs.map((t) => (
          <div
            key={t.id}
            role="tabpanel"
            id={`jpanel-${t.id}`}
            aria-labelledby={`jtab-${t.id}`}
            tabIndex={0}
            className={t.id === active ? "j-panel active" : "j-panel"}
          >
            {/* names the panel when scripts are off and every panel shows */}
            <p className="j-panel-head">{t.label}</p>
            <Panel id={t.id} now={now} link={link} />
          </div>
        ))}
      </div>
      </div>
    </div>
  );
}
