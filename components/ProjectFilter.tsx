"use client";

import { useCallback, useEffect, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { projects, workFilters } from "@/content/portfolio";

gsap.registerPlugin(ScrollTrigger);

const count = (id: string) => (id === "all" ? projects.length : projects.filter((p) => p.tags.includes(id)).length);

/**
 * Chips above Selected work. Every card stays on the page (so links to #project always work); a chip just
 * hides the cards whose data-tags don't include it. Anything that points at a hidden card (a skill link,
 * an orbit tile) switches back to All first.
 */
export default function ProjectFilter() {
  const [active, setActive] = useState("all");

  const apply = useCallback((id: string) => {
    setActive(id);
    const cards = Array.from(document.querySelectorAll<HTMLElement>("#work .card"));
    const shown: HTMLElement[] = [];
    for (const c of cards) {
      const on = id === "all" || (c.dataset.tags ?? "").split(" ").includes(id);
      c.hidden = !on;
      if (on) shown.push(c);
    }
    ScrollTrigger.refresh();
    // a short fade-up for the cards that stay, then hand them back to CSS (the hover lift uses translate)
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.fromTo(shown, { opacity: 0, y: 12 }, {
        opacity: 1, y: 0, duration: 0.35, ease: "power2.out", stagger: 0.05, overwrite: true,
        onComplete: () => shown.forEach((el) => { el.classList.add("in"); gsap.set(el, { clearProps: "all" }); }),
      });
    } else {
      shown.forEach((el) => el.classList.add("in"));
    }
  }, []);

  useEffect(() => {
    const isHidden = (id: string) => !!document.getElementById(id)?.hidden;
    // links to a project (#careeriq …) from the toolkit
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
      if (a && a.hash.length > 1 && isHidden(a.hash.slice(1))) apply("all");
    };
    // the orbit tiles announce where they are about to scroll
    const onReveal = (e: Event) => {
      const ids = (e as CustomEvent<string[]>).detail ?? [];
      if (ids.some(isHidden)) apply("all");
    };
    document.addEventListener("click", onClick, true);
    document.addEventListener("work:reveal", onReveal);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("work:reveal", onReveal);
    };
  }, [apply]);

  const chips = [{ id: "all", label: "All" }, ...workFilters];
  return (
    <div className="filters" role="group" aria-label="Filter projects">
      {chips.map((f) => (
        <button
          key={f.id}
          type="button"
          className="chip"
          aria-pressed={active === f.id}
          onClick={() => apply(f.id)}
        >
          {f.label}
          <span className="chip-count">{count(f.id)}</span>
        </button>
      ))}
    </div>
  );
}
