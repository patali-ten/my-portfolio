# Patali Tennakoon Portfolio

Personal portfolio of a final-year Data Science undergraduate: selected projects with their data, approach and results, a toolkit, a timeline, and a way to get in touch.

**Live site:** [https://patali-tennakoon.vercel.app/](https://patali-tennakoon.vercel.app/)

![Home page of the portfolio in dark mode](docs/screenshot.png)

## Highlights

- **Gaze portrait.** The hero portrait turns to follow the cursor (or a tap on touch screens), cross-fading between nine poses and returning to centre when idle. A slow orbit of tool logos surrounds it; each logo shows how many projects used that tool.
- **Journey time strip.** Education, leadership and experience on one timeline, with tabs for each area plus certifications and highlights.
- **Skills linked to projects.** Hovering or focusing a skill highlights the projects it was used in, the toolkit can be filtered by project, and the project grid can be filtered by category.
- **Working contact form.** Sends messages through Web3Forms, with inline validation, spam protection and clear sending, success and error states.
- **Light and dark themes.** Follows the system setting on the first visit, remembers the visitor's choice and loads without a flash of the wrong theme.
- **Accessible and motion-aware.** Keyboard navigable with visible focus, labelled controls and colour contrast that passes in both themes. With `prefers-reduced-motion`, the portrait and orbit stand still.

## Tech stack

| Area | Used |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19 |
| Language | TypeScript 5 |
| Styling | Plain CSS with design tokens for both themes |
| Animation | GSAP with `@gsap/react` |
| Font | Nunito (variable, via `@fontsource-variable/nunito`) |
| Contact form | Web3Forms |
| Hosting | Vercel |

## Run locally

**Prerequisites:** Node.js 20.9 or later, and npm.

```bash
git clone https://github.com/patali-ten/my-portfolio.git
cd my-portfolio
npm install
```

The contact form needs a free access key from [Web3Forms](https://web3forms.com). Copy the example file and paste your key into it:

```bash
cp .env.example .env.local
```

```env
NEXT_PUBLIC_WEB3FORMS_KEY=your-access-key
```

Without a key the site still runs, but the form shows an error message when submitted.

```bash
npm run dev      # http://localhost:3000
npm run build    # production build
npm start        # serve the production build
```

## Project structure

```
app/            layout, page, global styles and colour tokens
components/     page sections (Hero, Journey, Toolkit, ContactForm, ...)
content/
  portfolio.ts  all text: profile, projects, timeline, links
  skills.ts     the toolkit: each skill, its category and the projects it was used in
public/
  character/    the nine portrait poses
  projects/     project screenshots
  tools/        tool logos
  resume.pdf    downloadable CV
docs/           README screenshot
```

To update the site, edit `content/portfolio.ts` and `content/skills.ts`. The components read from these files, so no text is hard-coded elsewhere.

## Deployment

The site is deployed on [Vercel](https://vercel.com):

1. Import the GitHub repository in Vercel. It detects Next.js automatically; no build settings need changing.
2. Under **Settings → Environment Variables**, add `NEXT_PUBLIC_WEB3FORMS_KEY` with your Web3Forms access key.
3. Deploy. If you add or change the variable later, redeploy so the new value is built in.

## Contact

- Email: [patalitennakoon@gmail.com](mailto:patalitennakoon@gmail.com)
- LinkedIn: [linkedin.com/in/patalitennakoon](https://www.linkedin.com/in/patalitennakoon/)
- GitHub: [github.com/patali-ten](https://github.com/patali-ten)

## Rights

Logos and trademarks of tools, institutions and organisations belong to their respective owners.

All content, including text, images and the portrait, is © Patali Tennakoon. All rights reserved.
