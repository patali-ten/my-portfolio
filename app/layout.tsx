import type { Metadata } from "next";
import "@fontsource-variable/nunito/wght.css";
import "@fontsource-variable/nunito/wght-italic.css";
import "./globals.css";
import { profile, site } from "@/content/portfolio";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  alternates: { canonical: "/" },
  title: `${profile.name} - ${profile.role}`,
  description: site.description,
  openGraph: { type: "website", url: "/", title: `${profile.name} — ${profile.role}`, description: site.description },
  twitter: { card: "summary_large_image", title: `${profile.name} — ${profile.role}`, description: site.description },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* sets the theme before the page paints (no light flash in dark mode), and marks that scripts run so reveals may start hidden */}
        <script
          dangerouslySetInnerHTML={{
            __html: `document.documentElement.classList.add("js");try{var t=localStorage.getItem("theme");if(!t)t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t}catch(e){}`,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
