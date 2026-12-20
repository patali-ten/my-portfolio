# Claude Code prompts, in order

Your character is already done: the 9 poses are in `public/character/`, aligned and cut out.
Before you start, put your CV at `public/resume.pdf` and your CV-notes document at `source/cv-notes.docx` (or .pdf/.md).

Paste one prompt, check http://localhost:3000, then move to the next one.

---

### 1 · Look around (no changes)
```
Read CLAUDE.md, content/portfolio.ts, components/GazePortrait.tsx and app/globals.css.
Summarise how the site is built and what I still need to fill in. Don't change anything yet.
```

### 2 · Fill in my content
```
Fill content/portfolio.ts using public/resume.pdf and source/cv-notes.docx.
- profile: name, shortName, bio (2–3 sentences), location, openTo, email, links
- projects: my 3–6 strongest. For each: question, data (source/size/mess), approach steps, metric vs baseline, stack, links.
  Order: end-to-end/deployed first, then classic ML, then EDA/visualisation.
- skills: only skills used in a project or job. Set backedBy to the project ids that prove each one.
- timeline: education + experience, written as outcomes, not duties.
- achievements: certifications, competitions, hackathons. writing: any articles.
Rules: don't invent any numbers, dates, tools or links. Anything missing stays as a [placeholder].
At the end, give me a list of every placeholder left and what I need to give you for each.
```

### 3 · The designer (Hallmark)
```
Use Hallmark to refine this portfolio's design. Keep:
- all content in content/portfolio.ts
- the GazePortrait hero working exactly as it does now
- BOTH themes and the token system in app/globals.css (light: lilac paper with soft shading; dark: black mixed with purple with plum/magenta shading). The palette comes from my plum hoodie.
Improve typography, spacing, layout and section design within that palette.
Show me three directions that fit and wait for my pick. Check both themes.
```

### 4 · The animator (GSAP skills): one moment only
```
Use the GSAP skills. The gaze portrait is the one big moving moment, so don't add another.
Only polish: (1) the hero text entrance on first load, (2) the project metric bars growing when they scroll into view,
(3) a smooth colour transition when switching between light and dark mode.
Tell me what will move and why before writing code. It must stay smooth on a phone and respect reduced motion.
```

### 5 · The reviewer (unslop)
```
/unslop-anything review my site
```
then
```
/unslop-anything treat the home page
```
If it flags the purple shading or the gradient on my name, tell it: "Keep those, they're my choice. Fix everything else."

### 6 · Final check
```
Run npm run build. Then check the site in light AND dark mode at 375, 768, 1280 and 1920px wide and fix anything that breaks.
Check every link works, every image has alt text and text contrast passes in both themes.
```
