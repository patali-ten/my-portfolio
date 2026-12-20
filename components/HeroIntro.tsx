"use client";

import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

/**
 * First-load entrance for the hero text: greeting, tagline, bio, then the buttons, fading up once.
 * The start state (.js .enter, opacity 0) is set in CSS so there's no flash; without scripts the text is just there.
 */
export default function HeroIntro() {
  useGSAP(() => {
    const items = gsap.utils.toArray<HTMLElement>("#top .enter");
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        items,
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.6, ease: "power3.out", stagger: 0.09, delay: 0.1, clearProps: "transform" }
      );
    });
    mm.add("(prefers-reduced-motion: reduce)", () => {
      gsap.set(items, { opacity: 1 });
    });
    return () => mm.revert();
  });
  return null;
}
