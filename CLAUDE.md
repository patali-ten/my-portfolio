# Project rules for Claude Code

This is a personal portfolio for a final-year Data Science undergraduate. Next.js (App Router) + plain CSS, deployed on Vercel.

## Where things live
- `content/portfolio.ts`: ALL text, projects, timeline and links. Edit content here; never hard-code it in components.
- `content/skills.ts`: the Technical Toolkit (each skill, its one category, and the featured or GitHub projects it was used in).
- `components/Journey.tsx`: "Journey so far" as tabs (experience, leadership, education, certifications, highlights). Tab order and names are `journeyTabs` in `content/portfolio.ts`.
- Time strip lanes (`components/TimeStrip.tsx`): one lane per tab (Education, Leadership, Experience, top to bottom). Entries of the same tab share their lane when their dates don't overlap; a tab gets an extra sub-lane only for entries that overlap in time.
- `components/GazePortrait.tsx`: the hero portrait that turns to follow the cursor.
- `public/character/{ul,u,ur,l,c,r,dl,d,dr}.webp`: the 9 poses, as lossless WebP (the PNG originals, same pixels, are in `source/character-png/`). The centre pose loads first (preloaded in <head>); the other eight load on the first pointer movement or when the browser goes idle. `{pose}-560.webp` are 560px copies (WebP quality 92, alpha lossless) served to phones and 1x screens through srcset; regenerate them from `source/character-png/` if a pose ever changes. **Already finished**: aligned, background removed, edges cleaned, 800×875 (the bottom 75px of hoodie was added from the sheet so it isn't cut off at the headphones). Do NOT re-slice or regenerate them unless I ask. The original sheet is in `source/character_sheet.png`.
- `components/ThemeToggle.tsx` + the inline script in `app/layout.tsx`: light/dark mode (remembers choice, follows the system setting on first visit, no flash).
- `app/globals.css`: ALL colours are tokens at the top, under `[data-theme="light"]` and `[data-theme="dark"]`. Restyle through tokens.
- `public/resume.pdf`: the downloadable CV.

## Look and feel (decided by the owner, keep it)
- **Two themes.** Light: lilac-tinted paper with soft lilac/peach/rose shading. Dark: near-black mixed with purple, with plum/magenta/indigo shading.
- The palette comes from the portrait: plum hoodie (accent), rose (accent-2), warm skin tones, black headphones.
- The multicolour shading is a deliberate owner choice and is allowed. It must stay soft, blurred and in the background. No neon, no hard rainbow gradients, no gradient-filled cards or buttons. Gradient text is only on the name in the hero.
- Every change must look right in BOTH themes. Check both before saying you're done.

## Non-negotiables
1. **One moving moment.** The gaze portrait is the hero moment. The tool orbit around it (`components/ToolOrbit.tsx`: two thin rings behind the portrait, the outer one turning once every ~90s; 7 to 8 tiles with official logos of tools from the skills list, each bobbing slowly; on desktop the orbit leans a little opposite to the cursor) is part of that same moment, not a second one. Tiles never cover the face, use the card surface with a hairline border and no glow, and are real controls: hover or focus shows "Tool · used in N projects" and outlines those project cards (the skill's featured projects in `content/skills.ts`), click scrolls to the first. Which tools appear is set by `orbit` in `content/portfolio.ts`. Phones: 4 to 5 smaller tiles, no lean, tap shows the label. It pauses off-screen and when the tab is hidden, and stands still under reduced motion. Everything else moves quietly (hero text fade-up on first load, card fade-up, bar growth, the theme cross-fade). No particle backgrounds elsewhere, no typewriter text, no cursor trails, no scroll-jacking, no animated page background.
2. **No invented facts.** Never make up metrics, dates, companies, testimonials or GitHub stars. If something is missing, leave a `[placeholder]` and tell me.
3. **No AI-slop tells:** no glassmorphism everywhere, no sparkle/emoji icons, no "Passionate about leveraging data to drive insights" copy, no three identical feature cards, no stock photos.
4. **Numbers are the hook.** Every project shows the question, the data (source/size/mess), the approach, and a real metric against a baseline.
5. Keep the gaze portrait smooth: cross-fade between poses, never a hard jump. Return to centre after ~1.6s idle. Respect `prefers-reduced-motion`. Works on touch.
6. Must look right at 375px, 768px, 1280px and 1920px wide.
7. Lighthouse: aim for 90+ performance and 100 accessibility. Text contrast must pass in both themes.

## Commands
- `npm run dev` → http://localhost:3000
- `npm run build` → must pass before any push
