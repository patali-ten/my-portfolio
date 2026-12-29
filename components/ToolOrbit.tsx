"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { orbit, projects } from "@/content/portfolio";
import { featuredIds, skills } from "@/content/skills";

gsap.registerPlugin(useGSAP);

/**
 * Tool orbit around the gaze portrait: two thin rings behind it, tiles of the tools from the skills list in front.
 * Part of the portrait's moment. It never touches .gaze or GazePortrait: it has its own pointer listener and
 * moves only its own rings and tiles. Hover/focus a tile to see where the tool was used; click to go there.
 */

// where each tile sits on an ellipse around the portrait (degrees, 0 = right, 90 = down); never over the face
const DESK = [-150, -30, 15, 165, -115, 50, -65, 130];
const PHONE = [-150, -30, 15, 165, 130];
const at = (deg: number, rx: number, ry: number, rxRight = rx) => {
  const a = (deg * Math.PI) / 180;
  const c = Math.cos(a);
  return [50 + (c > 0 ? rxRight : rx) * c, 50 + ry * Math.sin(a)].map((v) => `${v.toFixed(2)}%`);
};

const TILES = (() => {
  let phoneSlot = 0;
  return orbit.map((t, i) => {
    const ids = featuredIds(skills.find((s) => s.name === t.skill));
    const dAng = DESK[i % DESK.length];
    const pAng = t.phone ? PHONE[phoneSlot++ % PHONE.length] : 90;
    const [x, y] = at(dAng, 62, 47, 55);
    const [px, py] = at(pAng, 53, 46);
    // labels open towards the middle, so the ones on the right never run off the screen
    const side = (deg: number) => (Math.cos((deg * Math.PI) / 180) > 0.2 ? "r" : Math.cos((deg * Math.PI) / 180) < -0.2 ? "l" : "c");
    const n = ids.length;
    return {
      ...t,
      ids,
      tip: `${t.label} · used in ${n} project${n === 1 ? "" : "s"}`,
      used: `used in ${n} project${n === 1 ? "" : "s"}`,
      aria: `${t.label}, used in ${n} project${n === 1 ? "" : "s"}${
        n ? `: ${ids.map((id) => projects.find((p) => p.id === id)?.short ?? id).join(", ")}. Go to the first one` : ""
      }`,
      side: side(dAng),
      pside: side(pAng),
      style: { "--x": x, "--y": y, "--px": px, "--py": py } as React.CSSProperties,
    };
  });
})();

const cards = (ids: string[]) => ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];

export default function ToolOrbit() {
  const root = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<number | null>(null); // the tapped tile on touch screens
  const held = useRef<number | undefined>(undefined);

  // a right-hand label goes beside its tile when the screen has room, otherwise just under it (still clear of the face)
  const place = (btn: HTMLElement) => {
    const li = btn.parentElement;
    const tip = li?.querySelector<HTMLElement>(".tile-tip");
    if (!li || !tip || li.dataset.side !== "r") return;
    li.classList.remove("under");
    const room = innerWidth - 16 - (li.getBoundingClientRect().right + 8);
    li.classList.toggle("under", tip.offsetWidth > room);
  };

  const light = (ids: string[], on: boolean) => cards(ids).forEach((c) => c.classList.toggle("hl", on));

  const go = (ids: string[]) => {
    // if a filter chip has hidden the card, the filter switches back to All first (ProjectFilter.tsx)
    document.dispatchEvent(new CustomEvent("work:reveal", { detail: ids }));
    const all = cards(ids);
    if (!all.length) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    all[0].scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    all[0].setAttribute("tabindex", "-1");
    all[0].focus({ preventScroll: true });
    // keep the cards lit for a moment after arriving
    light(ids, true);
    window.clearTimeout(held.current);
    held.current = window.setTimeout(() => light(ids, false), 2400);
  };

  const onClick = (i: number) => {
    const touch = matchMedia("(hover: none)").matches;
    if (touch && open !== i) {
      // first tap shows the label and lights the cards; a second tap goes there
      if (open !== null) light(TILES[open].ids, false);
      setOpen(i);
      light(TILES[i].ids, true);
      return;
    }
    setOpen(null);
    go(TILES[i].ids);
  };

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(
        {
          any: "all", // matchMedia only calls back when a condition matches; this one always does
          reduce: "(prefers-reduced-motion: reduce)",
          fine: "(hover: hover) and (pointer: fine) and (min-width: 60.01rem)",
        },
        (ctx) => {
          const { reduce, fine } = ctx.conditions as { reduce: boolean; fine: boolean };
          const rings = gsap.utils.toArray<HTMLElement>(".ring", el);
          const tiles = gsap.utils.toArray<HTMLElement>(".tile", el);
          const outer = el.querySelector(".ring-outer");
          const layer = el.querySelector(".orbit-tiles");

          if (reduce) {
            gsap.set([...rings, ...tiles], { opacity: 1 });
            return;
          }

          // first load: rings, then the tiles one by one (after the hero text has started)
          gsap.timeline({ delay: 0.3 })
            .to(rings, { opacity: 1, duration: 0.8, ease: "power2.out", stagger: 0.15 })
            .fromTo(tiles, { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.5, ease: "back.out(1.6)", stagger: 0.07, clearProps: "scale" }, "-=0.4");

          // the outer ring turns once every 90 s; each tile bobs on its own slow loop
          const loops: gsap.core.Tween[] = [
            gsap.to(outer, { rotation: "+=360", duration: 90, ease: "none", repeat: -1 }),
            ...tiles.map((t) =>
              gsap.to(t.querySelector(".tile-face"), {
                y: gsap.utils.random(3, 5) * (Math.random() < 0.5 ? -1 : 1),
                duration: gsap.utils.random(2.6, 4.2),
                ease: "sine.inOut",
                yoyo: true,
                repeat: -1,
                delay: gsap.utils.random(0, 1.5),
              })
            ),
          ];

          // pause while the hero is off-screen or the tab is hidden
          let visible = true;
          const sync = () => loops.forEach((l) => (visible && !document.hidden ? l.resume() : l.pause()));
          const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); });
          io.observe(el);
          document.addEventListener("visibilitychange", sync);

          let onMove: ((e: PointerEvent) => void) | null = null;
          if (fine) {
            // the orbit leans a little opposite to the cursor (the portrait leans towards it)
            const tx = gsap.quickTo(layer, "x", { duration: 0.9, ease: "power3.out" });
            const ty = gsap.quickTo(layer, "y", { duration: 0.9, ease: "power3.out" });
            const rx = gsap.quickTo(rings, "x", { duration: 1.1, ease: "power3.out" });
            const ry = gsap.quickTo(rings, "y", { duration: 1.1, ease: "power3.out" });
            onMove = (e: PointerEvent) => {
              const nx = Math.max(-1, Math.min(1, (e.clientX / innerWidth) * 2 - 1));
              const ny = Math.max(-1, Math.min(1, (e.clientY / innerHeight) * 2 - 1));
              tx(-nx * 8); ty(-ny * 6); rx(-nx * 4); ry(-ny * 3);
            };
            window.addEventListener("pointermove", onMove, { passive: true });
          }

          return () => {
            io.disconnect();
            document.removeEventListener("visibilitychange", sync);
            if (onMove) window.removeEventListener("pointermove", onMove);
          };
        }
      );
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <div ref={root} className="orbit">
      <div className="ring ring-outer" aria-hidden="true" />
      <div className="ring ring-inner" aria-hidden="true" />
      <ul className="orbit-tiles" aria-label="Tools I use">
        {TILES.map((t, i) => (
          <li key={t.skill} className={`tile${t.phone ? "" : " desk-only"}${open === i ? " open" : ""}`} style={t.style} data-side={t.side} data-pside={t.pside}>
            <button
              type="button"
              className="tile-face"
              aria-label={t.aria}
              onPointerEnter={(e) => { if (e.pointerType === "mouse") { place(e.currentTarget); light(t.ids, true); } }}
              onPointerLeave={(e) => e.pointerType === "mouse" && light(t.ids, false)}
              onFocus={(e) => { place(e.currentTarget); light(t.ids, true); }}
              onBlur={() => { light(t.ids, false); if (open === i) setOpen(null); }}
              onClick={() => onClick(i)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className={t.iconDark ? "icon-light" : undefined} src={t.icon} alt="" width={28} height={28} loading="lazy" decoding="async" />
              {t.iconDark && (
                // eslint-disable-next-line @next/next/no-img-element
                <img className="icon-dark" src={t.iconDark} alt="" width={28} height={28} loading="lazy" decoding="async" />
              )}
            </button>
            <span className="tile-tip" aria-hidden="true"><strong>{t.label}</strong><span>{t.used}</span></span>
          </li>
        ))}
      </ul>
      {/* phones: the tapped tile's label, shown once under the portrait */}
      <p className={`orbit-caption${open !== null ? " on" : ""}`} aria-live="polite">{open !== null ? TILES[open].tip : ""}</p>
    </div>
  );
}
