"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A project card's picture, requested only when the card comes within 400px of the viewport, so on a phone the
 * screenshots never compete with the hero portrait. The box keeps its 16:10 shape meanwhile (.card-img), so nothing
 * shifts. Without scripts the <noscript> copy shows instead.
 */
export default function CardShot({ src, alt }: { src: string; alt: string }) {
  const ref = useRef<HTMLImageElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setNear(true); io.disconnect(); }
    }, { rootMargin: "400px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={ref} className="card-shot" src={near ? src : undefined} alt={alt} decoding="async" />
      <noscript>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} loading="lazy" decoding="async" />
      </noscript>
    </>
  );
}
