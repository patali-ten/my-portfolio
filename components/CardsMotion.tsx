"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/**
 * Project cards fade up in a short stagger as they scroll in.
 * Start states live in CSS under html.js, so the cards are visible without scripts.
 */
export default function CardsMotion() {
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      ScrollTrigger.batch(".card", {
        start: "top 88%",
        once: true,
        onEnter: (batch) => {
          gsap.to(batch, {
            opacity: 1, y: 0, duration: 0.6, ease: "power3.out", stagger: 0.12,
            // hand the card back to CSS once it is in, so the hover lift (translate) is not overridden
            onComplete: () => batch.forEach((el) => { el.classList.add("in"); gsap.set(el, { clearProps: "all" }); }),
          });
        },
      });
    });
    mm.add("(prefers-reduced-motion: reduce)", () => {
      gsap.utils.toArray<HTMLElement>(".card").forEach((el) => el.classList.add("in"));
    });
    return () => mm.revert();
  });
  return null;
}
