"use client";

import type { ReactNode } from "react";

/**
 * A link to the contact form that also puts the cursor in its first field, so "Say Hi" leads straight into writing.
 * Without scripts it is a plain #contact link.
 */
export default function ContactLink({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <a
      className={className}
      href="#contact"
      onClick={() => {
        // after the browser has followed the link; preventScroll keeps the (smooth) scroll to the section in charge
        requestAnimationFrame(() => document.getElementById("cf-name")?.focus({ preventScroll: true }));
      }}
    >
      {children}
    </a>
  );
}
