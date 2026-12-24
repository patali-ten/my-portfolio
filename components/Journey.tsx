"use client";

// "Journey so far": a tab per part of the path (experience, leadership, education, certifications, highlights).
// Desktop: a vertical rail of tabs beside the panel. Phones and tablets: one scrolling row of tabs above it.
// One plum indicator slides to the chosen tab. All panels sit in one grid cell, the inactive ones hidden but still
// taking space, so the box is always as tall as the tallest panel and nothing below moves when the tab changes.
// Without scripts (no html.js) every panel shows, one after another, under its own name.
import { useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { achievements, certifications, journeyTabs, timeline, writing } from "@/content/portfolio";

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

function Panel({ id }: { id: TabId }) {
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
        <li key={`${t.role}|${t.organisation}`} className="j-entry">
          {/* role, then organisation, then dates: three lines, no "@" */}
          <h3 {...anim()}>{t.role}</h3>
          <p {...anim()}><span className="j-org">{t.organisation}</span></p>
          <p {...anim()}><span className="j-when">{span(t.when)}</span></p>
          {renderPoints(t.detail, anim)}
        </li>
      ))}
    </ul>
  );
}

export default function Journey() {
  const [active, setActive] = useState<TabId>(tabs[0]?.id ?? "experience");
  const row = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);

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

  const select = (id: TabId, focus = false) => {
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
    <div className="journey">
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
            onClick={() => select(t.id)}
          >
            {t.label}
          </button>
        ))}
        <span className="j-indicator" ref={bar} aria-hidden="true" />
      </div>
      <div className="j-panels">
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
            <Panel id={t.id} />
          </div>
        ))}
      </div>
    </div>
  );
}
