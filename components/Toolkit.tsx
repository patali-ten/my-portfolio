"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { categories, skillProjects, skills, toolkitHint, type Skill } from "@/content/skills";

const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
const HOVER_OPEN = 200; // ms the pointer rests on a chip before its popover opens
const HOVER_CLOSE = 150; // ms grace after leaving, so the pointer can travel into the popover
const canHover = () => matchMedia("(hover: hover)").matches;
const keyboardFocus = (el: Element) => el.matches(":focus-visible");

function Icon({ s }: { s: Skill }) {
  return (
    <span className="skill-icon" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={s.iconDark ? "icon-light" : undefined} src={s.icon} alt="" width={20} height={20} loading="lazy" decoding="async" />
      {s.iconDark && (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="icon-dark" src={s.iconDark} alt="" width={20} height={20} loading="lazy" decoding="async" />
      )}
    </span>
  );
}

const Funnel = () => (
  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 5h18l-7 8.5V19l-4 2v-7.5L3 5z" />
  </svg>
);

const External = () => (
  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
  </svg>
);

/**
 * Technical toolkit: one row per category (name on the left, skills on the right). Tools with a logo come
 * first as chips; methods follow as quieter tags.
 * - A chip's "Used in" popover (a bottom sheet on phones) previews on hover (mouse) or keyboard focus, and a
 *   click or tap pins it until an outside click, Esc or another chip. It floats, so nothing moves.
 * - "Filter by project" dims every chip a project didn't use: a preview on hover or focus, kept on by a click.
 *   "All" (the default) shows every chip; Esc, an outside click or clicking the chosen project returns to it.
 */
export default function Toolkit({ heading }: { heading: string }) {
  const [open, setOpen] = useState<string | null>(null); // skill name
  const [pinned, setPinned] = useState(false);
  const [pos, setPos] = useState<{ left: number; top: number; sheet: boolean } | null>(null);
  const [lensPin, setLensPin] = useState<string | null>(null); // project name kept on by a click
  const [lensPeek, setLensPeek] = useState<string | null>(null); // project name under the pointer or focus
  const lens = lensPeek ?? lensPin;

  const wrap = useRef<HTMLDivElement>(null);
  const pop = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const focusPop = useRef(false); // move focus into the popover once it is placed (keyboard and touch opens)
  const quiet = useRef(false); // a focus we caused ourselves: don't let it re-open a preview
  const pointer = useRef("mouse");
  const chipFor = (name: string) => wrap.current?.querySelector<HTMLButtonElement>(`[data-skill="${slug(name)}"]`);

  const openRef = useRef<string | null>(null);
  openRef.current = open;
  const pinnedRef = useRef(false);
  pinnedRef.current = pinned;

  const show = useCallback((name: string, pin: boolean) => {
    clearTimeout(timer.current);
    setOpen(name);
    setPinned(pin);
  }, []);
  const close = useCallback((refocus: boolean) => {
    clearTimeout(timer.current);
    const cur = openRef.current;
    setOpen(null);
    setPinned(false);
    if (cur && refocus) {
      quiet.current = true;
      chipFor(cur)?.focus();
    }
  }, []);
  // a preview (never a pinned popover) closes after a short grace
  const hideSoon = useCallback(() => {
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => { if (!pinnedRef.current) close(false); }, HOVER_CLOSE);
  }, [close]);
  useEffect(() => () => clearTimeout(timer.current), []);

  // place the popover under its chip, kept inside the section; a bottom sheet on narrow screens
  useLayoutEffect(() => {
    if (!open || !wrap.current) return setPos(null);
    const sheet = matchMedia("(max-width: 40rem)").matches;
    const chip = chipFor(open);
    if (!chip) return;
    if (sheet) return setPos({ left: 0, top: 0, sheet });
    const w = wrap.current.getBoundingClientRect();
    const c = chip.getBoundingClientRect();
    const width = Math.min(300, w.width); // the popover's widest
    setPos({ left: Math.max(0, Math.min(c.left - w.left, w.width - width)), top: c.bottom - w.top + 8, sheet });
  }, [open]);

  useEffect(() => {
    if (pos && open && focusPop.current) {
      focusPop.current = false;
      pop.current?.focus();
    }
  }, [pos, open]);

  // outside click and Esc: the popover first, then the project lens
  useEffect(() => {
    if (!open && !lensPin) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (open && !pop.current?.contains(t) && !chipFor(open)?.contains(t)) close(false);
      if (lensPin && !wrap.current?.contains(t)) { setLensPin(null); setLensPeek(null); }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (open) {
        e.preventDefault();
        close(!!pop.current?.contains(document.activeElement) || chipFor(open) === document.activeElement);
      } else if (lensPin) {
        setLensPin(null);
        setLensPeek(null);
      }
    };
    // phones fire resize when the address bar slides; only a real width change closes it
    const width = window.innerWidth;
    const onResize = () => { if (open && window.innerWidth !== width) close(!!pop.current?.contains(document.activeElement)); };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [open, lensPin, close]);

  // a featured project: show its card (even if a Selected-work filter hid it), then scroll to it and focus it
  const goTo = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    const id = href.slice(1);
    document.dispatchEvent(new CustomEvent("work:reveal", { detail: [id] }));
    const card = document.getElementById(id);
    if (!card) return;
    e.preventDefault();
    close(false);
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
  const uses = (s: Skill) => !!lens && s.projects.some((p) => p.name === lens);

  const chip = (s: Skill) => (
    <li key={s.name}>
      <button
        type="button"
        className={[s.icon ? "skill" : "skill tag", uses(s) && "hit"].filter(Boolean).join(" ")}
        data-skill={slug(s.name)}
        aria-haspopup="dialog"
        aria-expanded={open === s.name}
        aria-controls={open === s.name ? popId : undefined}
        onPointerDown={(e) => { pointer.current = e.pointerType; }}
        onPointerEnter={(e) => {
          if (e.pointerType !== "mouse" || !canHover() || pinnedRef.current) return;
          clearTimeout(timer.current);
          timer.current = window.setTimeout(() => show(s.name, false), HOVER_OPEN);
        }}
        onPointerLeave={(e) => {
          if (e.pointerType !== "mouse" || pinnedRef.current) return;
          clearTimeout(timer.current);
          if (openRef.current) hideSoon();
        }}
        onFocus={(e) => {
          if (quiet.current) { quiet.current = false; return; }
          if (!pinnedRef.current && keyboardFocus(e.currentTarget)) show(s.name, false);
        }}
        onBlur={(e) => {
          if (pinnedRef.current || pop.current?.contains(e.relatedTarget as Node)) return;
          if (openRef.current === s.name) hideSoon();
        }}
        onClick={(e) => {
          if (open === s.name && pinned) return close(false);
          // a keyboard press (detail 0) or a tap carries focus into the popover; a mouse click leaves it here
          focusPop.current = e.detail === 0 || pointer.current !== "mouse";
          show(s.name, true);
          if (focusPop.current && open === s.name && pos) { focusPop.current = false; pop.current?.focus(); }
        }}
      >
        {s.icon && <Icon s={s} />}
        {s.name}
      </button>
    </li>
  );

  const lensName = skillProjects.find((p) => p.name === lens)?.name;

  return (
    <div className="toolkit" ref={wrap} data-lens={lens ? "" : undefined}>
      <div className="section-head">
        <div className="section-title">
          <h2>{heading}</h2>
          <p className="section-hint">
            <span className="hint-hover">{toolkitHint.hover}</span>
            <span className="hint-touch">{toolkitHint.touch}</span>
          </p>
          <div className="kit-lens" role="group" aria-labelledby="kit-lens-label">
            <span id="kit-lens-label" className="kit-lens-label"><Funnel />Filter by project</span>
            <ul>
              <li>
                <button
                  type="button"
                  className={lensPin ? "lens-btn" : "lens-btn on"}
                  aria-pressed={!lensPin}
                  onClick={() => { setLensPin(null); setLensPeek(null); }}
                >
                  All
                </button>
              </li>
              {skillProjects.map((p) => (
                <li key={p.name}>
                  <button
                    type="button"
                    className={lensPin === p.name ? "lens-btn on" : lensPeek === p.name ? "lens-btn peek" : "lens-btn"}
                    aria-pressed={lensPin === p.name}
                    onPointerEnter={(e) => { if (e.pointerType === "mouse" && canHover()) setLensPeek(p.name); }}
                    onPointerLeave={(e) => { if (e.pointerType === "mouse") setLensPeek(null); }}
                    onFocus={(e) => { if (keyboardFocus(e.currentTarget)) setLensPeek(p.name); }}
                    onBlur={() => setLensPeek(null)}
                    onClick={() => {
                      const off = lensPin === p.name;
                      setLensPin(off ? null : p.name);
                      setLensPeek(null);
                    }}
                  >
                    {p.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <p className="sr-only" aria-live="polite">{lensName ? `Showing skills used in ${lensName}` : ""}</p>
        </div>
      </div>

      {categories.map((c) => {
        const items = skills.filter((s) => s.category === c.id);
        const tools = items.filter((s) => s.icon);
        const methods = items.filter((s) => !s.icon);
        const miss = !!lens && !items.some(uses);
        return (
          <section key={c.id} className={miss ? "kit-row miss" : "kit-row"} aria-labelledby={`kit-${c.id}`}>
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
            onPointerEnter={(e) => { if (e.pointerType === "mouse") clearTimeout(timer.current); }}
            onPointerLeave={(e) => { if (e.pointerType === "mouse" && !pinnedRef.current) hideSoon(); }}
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
              {/* a preview closes itself; only a pinned popover (every tap on touch) needs the button */}
              {(pinned || pos.sheet) && (
                <button type="button" className="pop-close" aria-label="Close" onClick={() => close(true)}>
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
                </button>
              )}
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
