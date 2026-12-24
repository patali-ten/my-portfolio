"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { categories, skills, type Skill } from "@/content/skills";

const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-");

function Icon({ s }: { s: Skill }) {
  return (
    <span className="skill-icon" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={s.iconDark ? "icon-light" : undefined} src={s.icon} alt="" width={20} height={20} />
      {s.iconDark && (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="icon-dark" src={s.iconDark} alt="" width={20} height={20} />
      )}
    </span>
  );
}

const External = () => (
  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
  </svg>
);

/**
 * Technical toolkit: one row per category (name on the left, skills on the right). Tools with a logo come
 * first as chips; methods follow as quieter tags. Any of them opens a small popover (a bottom sheet on
 * phones) listing where it was used. The popover floats over the rows, so opening it never moves anything.
 */
export default function Toolkit() {
  const [open, setOpen] = useState<string | null>(null); // skill name
  const [pos, setPos] = useState<{ left: number; top: number; sheet: boolean } | null>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const pop = useRef<HTMLDivElement>(null);
  const chipFor = (name: string) => wrap.current?.querySelector<HTMLButtonElement>(`[data-skill="${slug(name)}"]`);

  const openRef = useRef<string | null>(null);
  openRef.current = open;
  const close = useCallback((refocus: boolean) => {
    const cur = openRef.current;
    setOpen(null);
    if (cur && refocus) chipFor(cur)?.focus();
  }, []);

  // place the popover under its chip, kept inside the section; a bottom sheet on narrow screens
  useLayoutEffect(() => {
    if (!open || !wrap.current) return setPos(null);
    const sheet = matchMedia("(max-width: 40rem)").matches;
    const chip = chipFor(open);
    if (!chip) return;
    if (sheet) return setPos({ left: 0, top: 0, sheet });
    const w = wrap.current.getBoundingClientRect();
    const c = chip.getBoundingClientRect();
    const width = Math.min(320, w.width);
    setPos({ left: Math.max(0, Math.min(c.left - w.left, w.width - width)), top: c.bottom - w.top + 8, sheet });
  }, [open]);

  // move focus into the popover once it is placed
  useEffect(() => { if (pos && open) pop.current?.focus(); }, [pos, open]);

  // close on outside click, Esc, resize; one popover at a time by construction
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (pop.current?.contains(t) || chipFor(open)?.contains(t)) return;
      close(false);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { e.preventDefault(); close(true); } };
    // phones fire resize when the address bar slides; only a real width change closes it
    const width = window.innerWidth;
    const onResize = () => { if (window.innerWidth !== width) close(!!pop.current?.contains(document.activeElement)); };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [open, close]);

  // a featured project: show its card (even if a Selected-work filter hid it), then scroll to it and focus it
  const goTo = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    const id = href.slice(1);
    document.dispatchEvent(new CustomEvent("work:reveal", { detail: [id] }));
    const card = document.getElementById(id);
    if (!card) return;
    e.preventDefault();
    setOpen(null);
    requestAnimationFrame(() => {
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      card.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
      card.setAttribute("tabindex", "-1");
      card.focus({ preventScroll: true });
    });
  };

  const cur = skills.find((s) => s.name === open);
  const feat = cur?.projects.filter((p) => p.type === "featured") ?? [];
  const hub = cur?.projects.filter((p) => p.type === "github") ?? [];
  const popId = "skill-pop";

  const chip = (s: Skill) => (
    <li key={s.name}>
      <button
        type="button"
        className={s.icon ? "skill" : "skill tag"}
        data-skill={slug(s.name)}
        aria-haspopup="dialog"
        aria-expanded={open === s.name}
        aria-controls={open === s.name ? popId : undefined}
        onClick={() => setOpen((o) => (o === s.name ? null : s.name))}
      >
        {s.icon && <Icon s={s} />}
        {s.name}
      </button>
    </li>
  );

  return (
    <div className="toolkit" ref={wrap}>
      {categories.map((c) => {
        const items = skills.filter((s) => s.category === c.id);
        const tools = items.filter((s) => s.icon);
        const methods = items.filter((s) => !s.icon);
        return (
          <section key={c.id} className="kit-row" aria-labelledby={`kit-${c.id}`}>
            <div className="kit-label">
              <h3 id={`kit-${c.id}`}>{c.label}</h3>
            </div>
            <ul className="kit-skills">
              {tools.map(chip)}
              {methods.map(chip)}
            </ul>
          </section>
        );
      })}

        {cur && pos && (
          <>
            {pos.sheet && <div className="sheet-scrim" aria-hidden="true" />}
            <div
              ref={pop}
              id={popId}
              role="dialog"
              aria-labelledby={`${popId}-title`}
              tabIndex={-1}
              className={`skill-pop${pos.sheet ? " sheet" : ""}`}
              style={pos.sheet ? undefined : { left: pos.left, top: pos.top }}
              onBlur={(e) => {
                // tabbing out of the popover (not to its own chip) closes it
                const to = e.relatedTarget as Node | null;
                if (to && !pop.current?.contains(to) && !chipFor(cur.name)?.contains(to)) close(false);
              }}
            >
              <div className="pop-head">
                <p id={`${popId}-title`} className="pop-title">
                  <strong>{cur.name}</strong>
                  {cur.detail && <span>{cur.detail}</span>}
                </p>
                <button type="button" className="pop-close" aria-label="Close" onClick={() => close(true)}>
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
                </button>
              </div>
              {feat.length > 0 && (
                <>
                  <p className="pop-label">Used in</p>
                  <ul className="pop-list">
                    {feat.map((p) => (
                      <li key={p.href}>
                        <a href={p.href} onClick={(e) => goTo(e, p.href)}>{p.name}</a>
                      </li>
                    ))}
                  </ul>
                </>
              )}
              {hub.length > 0 && (
                <>
                  <p className="pop-label">{feat.length ? "Also on GitHub" : "Used in, on GitHub"}</p>
                  <ul className="pop-list">
                    {hub.map((p) => (
                      <li key={p.name}>
                        {p.href ? (
                          <a href={p.href} target="_blank" rel="noreferrer">
                            {p.name} <External />
                            <span className="sr-only"> (opens in a new tab)</span>
                          </a>
                        ) : (
                          <span>{p.name}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </>
        )}
    </div>
  );
}
