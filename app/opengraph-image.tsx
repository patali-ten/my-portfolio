import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { profile, site } from "@/content/portfolio";

// the link-preview image (LinkedIn, WhatsApp, X), rendered once at build time
export const alt = `${profile.name}, ${site.previewLine}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const [bold, semi, portrait] = await Promise.all([
    readFile(join(process.cwd(), "app/og/nunito-800.ttf")),
    readFile(join(process.cwd(), "app/og/nunito-600.ttf")),
    readFile(join(process.cwd(), "app/og/portrait.png")), // the centre pose (PNG copy of c.webp: the image renderer cannot read WebP)
  ]);
  const src = `data:image/png;base64,${portrait.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%", height: "100%", display: "flex", position: "relative",
          background: "linear-gradient(135deg, #140c1f 0%, #2a1745 45%, #4b2a78 80%, #6b3fa0 100%)",
          fontFamily: "Nunito",
        }}
      >
        {/* a soft rose glow behind the portrait */}
        <div
          style={{
            position: "absolute", right: 40, bottom: -160, width: 640, height: 640, borderRadius: 9999,
            background: "radial-gradient(circle, rgba(192, 86, 122, 0.45) 0%, rgba(192, 86, 122, 0) 68%)",
          }}
        />
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", paddingLeft: 80, width: 660 }}>
          <div style={{ fontSize: 84, fontWeight: 800, color: "#ffffff", lineHeight: 1.05, letterSpacing: -1.5 }}>
            {profile.name}
          </div>
          <div style={{ marginTop: 24, fontSize: 31, fontWeight: 600, color: "#e6d9f7" }}>{site.previewLine}</div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} width={549} height={600} style={{ position: "absolute", right: 70, bottom: 0 }} alt="" />
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Nunito", data: bold, weight: 800, style: "normal" },
        { name: "Nunito", data: semi, weight: 600, style: "normal" },
      ],
    },
  );
}
