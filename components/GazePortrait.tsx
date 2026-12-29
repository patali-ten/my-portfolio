"use client";

import { useEffect, useRef, useState } from "react";
import { preload } from "react-dom";

/**
 * The one moving moment of the site.
 * Nine pre-rendered poses (3×3 character sheet) stacked on top of each other.
 * We work out which way the cursor is from the portrait and cross-fade to that pose.
 * After the cursor rests for IDLE_MS, the character turns back to look at the viewer.
 *
 * Fades run in a requestAnimationFrame loop (no React re-render per move):
 * - the wanted pose starts fading in on top immediately, every time
 * - older poses only fade out once the new one is mostly opaque,
 *   so the head never goes see-through (no "blink") and never lags behind the cursor.
 */

export const POSES = ["ul", "u", "ur", "l", "c", "r", "dl", "d", "dr"] as const;
type Pose = (typeof POSES)[number];

const IDLE_MS = 1600;
const IN_MS = 130;   // new pose: fully visible after this long
const OUT_MS = 160;  // old poses: fade-out time once the new one is mostly in
const HOLD = 0.7;    // old poses wait until the new one reaches this opacity
const EXT = "webp";  // lossless WebP, the same pixels as the PNG originals in source/character-png

const SECTOR_POSE: Record<string, Pose> = {
  "0": "r", "1": "dr", "2": "d", "3": "dl", "4": "l", "-4": "l", "-3": "ul", "-2": "u", "-1": "ur",
};
const POSE_ANGLE: Partial<Record<Pose, number>> = {
  r: 0, dr: 1, d: 2, dl: 3, l: 4, ul: -3, u: -2, ur: -1,
};
const SIZES = "(max-width: 60rem) min(300px, 80vw), 440px"; // the portrait's shown width (.hero-figure)
const STEP = Math.PI / 4;
const HYST = STEP * 0.06; // just enough to stop flip-flopping on a boundary, small enough to feel instant

function poseFrom(dx: number, dy: number, size: number, current: Pose): Pose {
  // dx, dy = cursor offset from portrait centre (px)
  const dist = Math.hypot(dx, dy);
  const dead = size * 0.28; // inside this radius → look at viewer
  if (dist < (current === "c" ? dead * 1.04 : dead * 0.96)) return "c";
  const angle = Math.atan2(dy, dx); // -π..π, 0 = right, π/2 = down
  const cur = POSE_ANGLE[current];
  if (cur !== undefined) {
    let diff = Math.abs(angle - cur * STEP);
    if (diff > Math.PI) diff = 2 * Math.PI - diff;
    if (diff < STEP / 2 + HYST) return current;
  }
  return SECTOR_POSE[String(Math.round(angle / STEP))];
}

export default function GazePortrait({
  basePath = "/character/",
  alt,
}: {
  basePath?: string;
  alt: string;
}) {
  // the centre pose is the page's largest paint: announce it in <head> so the browser asks for it first
  preload(`${basePath}c.${EXT}`, {
    as: "image",
    imageSrcSet: `${basePath}c-560.${EXT} 560w, ${basePath}c.${EXT} 800w`,
    imageSizes: SIZES,
    fetchPriority: "high",
  });
  const wrap = useRef<HTMLDivElement>(null);
  const imgs = useRef<(HTMLImageElement | null)[]>([]);
  // the centre pose loads first and on its own (it is the one on screen). The other eight wait for the first pointer
  // movement or touch, or for the browser to go idle after the page has loaded, so on a slow phone they never compete
  // with the first paint
  const [rest, setRest] = useState(false);
  useEffect(() => {
    let done = false, idle = 0, timer = 0;
    const go = () => {
      if (done) return;
      done = true;
      setRest(true);
      off();
    };
    const later = () => {
      timer = window.setTimeout(() => {
        idle = "requestIdleCallback" in window ? window.requestIdleCallback(go, { timeout: 3000 }) : Number(globalThis.setTimeout(go, 0));
      }, 1500);
    };
    const off = () => {
      window.removeEventListener("pointermove", go);
      window.removeEventListener("pointerdown", go);
      window.removeEventListener("load", later);
    };
    window.addEventListener("pointermove", go, { passive: true });
    window.addEventListener("pointerdown", go, { passive: true });
    if (document.readyState === "complete") later();
    else window.addEventListener("load", later);
    return () => {
      off();
      clearTimeout(timer);
      if (idle && "cancelIdleCallback" in window) window.cancelIdleCallback(idle);
    };
  }, []);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const op: number[] = POSES.map((p) => (p === "c" ? 1 : 0)); // current opacity per pose
    const z: number[] = POSES.map((p) => (p === "c" ? 1 : 0)); // stacking: most recent pose on top
    let zTop = 1;
    let top = POSES.indexOf("c");
    const tilt = { x: 0, y: 0, tx: 0, ty: 0 };
    let idle: ReturnType<typeof setTimeout> | null = null;
    let raf = 0;
    let last = performance.now();
    // the loop sleeps once every fade has finished and the drift has come to rest, and wakes on the next change
    const wake = () => {
      if (reduce || raf) return;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };

    const paint = () => {
      imgs.current.forEach((img, i) => {
        if (!img) return;
        img.style.opacity = String(op[i]);
        img.style.zIndex = String(z[i]);
      });
    };

    const show = (p: Pose) => {
      const i = POSES.indexOf(p);
      if (i === top) return;
      // a pose that has not arrived yet would fade the face out to nothing: stay on the current one
      const img = imgs.current[i];
      if (!img || !img.complete || img.naturalWidth === 0) return;
      top = i;
      z[i] = ++zTop;
      wake();
      if (reduce) {
        op.fill(0);
        op[i] = 1;
        paint();
      }
    };

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height * 0.4); // roughly eye height
      show(poseFrom(dx, dy, r.width, POSES[top]));
      tilt.tx = Math.max(-1, Math.min(1, (dx / window.innerWidth) * 2));
      tilt.ty = Math.max(-1, Math.min(1, (dy / window.innerHeight) * 2));
      wake();

      if (idle) clearTimeout(idle);
      idle = setTimeout(() => {
        show("c");
        tilt.tx = 0;
        tilt.ty = 0;
        wake();
      }, IDLE_MS);
    };

    const loop = (now: number) => {
      const dt = Math.min(64, now - last);
      last = now;
      // the wanted pose fades in on top straight away
      op[top] = Math.min(1, op[top] + dt / IN_MS);
      // everything else fades out, but only once the new pose covers it
      if (op[top] >= HOLD) {
        for (let i = 0; i < op.length; i++) if (i !== top) op[i] = Math.max(0, op[i] - dt / OUT_MS);
      }
      paint();

      // a soft spring so the whole portrait drifts a few px with the cursor — never a hard jump
      tilt.x += (tilt.tx - tilt.x) * 0.08;
      tilt.y += (tilt.ty - tilt.y) * 0.08;
      el.style.setProperty("--tx", `${tilt.x * 10}px`);
      el.style.setProperty("--ty", `${tilt.y * 6}px`);
      const settled = op.every((v, i) => (i === top ? v === 1 : v === 0))
        && Math.abs(tilt.tx - tilt.x) < 0.002 && Math.abs(tilt.ty - tilt.y) < 0.002;
      raf = settled ? 0 : requestAnimationFrame(loop);
    };

    paint();
    window.addEventListener("pointermove", onMove, { passive: true });
    wake();
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
      if (idle) clearTimeout(idle);
    };
  }, []);

  return (
    <div ref={wrap} className="gaze" aria-label={alt} role="img">
      {POSES.map((p, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={p}
          ref={(n) => { imgs.current[i] = n; }}
          src={p === "c" || rest ? `${basePath}${p}.${EXT}` : undefined}
          // 560px wide for phones and 1x screens (shown at 300 to 440 CSS px; WebP quality 92, alpha lossless),
          // the 800px lossless original for sharper screens
          srcSet={p === "c" || rest ? `${basePath}${p}-560.${EXT} 560w, ${basePath}${p}.${EXT} 800w` : undefined}
          sizes={SIZES}
          alt=""
          draggable={false}
          // the centre pose is visible before JS runs
          style={{ opacity: p === "c" ? 1 : 0 }}
          // the centre pose first and at high priority; the rest right after it, so swaps never flash
          loading="eager"
          fetchPriority={p === "c" ? "high" : "low"}
          onLoad={p === "c" ? () => setRest(true) : undefined}
          decoding="async"
        />
      ))}
    </div>
  );
}
