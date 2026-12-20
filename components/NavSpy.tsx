"use client";

import { useEffect } from "react";

/**
 * Marks the nav link for the section in view (aria-current + the underline in CSS).
 * Updates while scrolling; a click marks its link at once and holds it until the smooth scroll ends,
 * so the underline doesn't flick across the sections passed on the way.
 */
export default function NavSpy() {
  useEffect(() => {
    const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('.nav-links a[href^="#"]'));
    const sections = links
      .map((a) => document.getElementById(a.hash.slice(1)))
      .filter((s): s is HTMLElement => !!s);

    const mark = (id: string | null) => {
      for (const a of links) {
        if (a.hash === `#${id}`) a.setAttribute("aria-current", "location");
        else a.removeAttribute("aria-current");
      }
    };

    let held = false;
    let hold: ReturnType<typeof setTimeout> | undefined;
    const release = () => { held = false; clearTimeout(hold); update(); };

    let frame = 0;
    function update() {
      frame = 0;
      if (held) return;
      const line = window.innerHeight * 0.35;
      let id: string | null = null;
      for (const s of sections) if (s.getBoundingClientRect().top <= line) id = s.id;
      // the last section may be too short to reach the line: count the page bottom as being there
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) id = sections.at(-1)?.id ?? id;
      mark(id);
    }
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };

    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element).closest<HTMLAnchorElement>(".nav-links a[href^='#']");
      if (!a) return;
      mark(a.hash.slice(1));
      held = true;
      clearTimeout(hold);
      hold = setTimeout(release, 1200); // fallback where scrollend isn't supported
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("scrollend", release);
    window.addEventListener("resize", onScroll);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("scrollend", release);
      window.removeEventListener("resize", onScroll);
      document.removeEventListener("click", onClick);
      cancelAnimationFrame(frame);
      clearTimeout(hold);
    };
  }, []);
  return null;
}
