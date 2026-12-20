# Portfolio: the full click-by-click guide

Order of work: **install tools → make your character → run the starter → fill content → designer → animator → reviewer → deploy.**
Commands go in a terminal. On Windows that's **PowerShell**: press the Windows key, type `PowerShell`, press Enter.

---

## Phase 0 · Install the tools (one time, ~20 min)

1. **Node.js (LTS).** Go to https://nodejs.org → click the big **LTS** download → run the installer → Next, Next, Finish.
   Check it: close and reopen PowerShell, then run `node -v`. You should see something like `v22.x` or newer.
2. **Git.** Go to https://git-scm.com/downloads → Windows → run the installer, keep all defaults.
   Check it: `git --version`.
   Then tell Git who you are (once):
   ```
   git config --global user.name "Your Name"
   git config --global user.email "you@email.com"
   ```
3. **VS Code** (to look at files). https://code.visualstudio.com → Download → install.
4. **Claude Code.** Needs a Claude Pro or Max plan (the free plan doesn't include it). In PowerShell:
   ```
   irm https://claude.ai/install.ps1 | iex
   ```
   (Mac: `curl -fsSL https://claude.ai/install.sh | bash`.)
   Close and reopen PowerShell, run `claude --version`. Then run `claude` once and log in through the browser window that opens.
5. **GitHub account.** https://github.com → Sign up (use a professional username, it appears on your CV).
6. **Vercel account.** https://vercel.com → Sign Up → **Continue with GitHub**. Choose the free Hobby plan.

---

## Phase 1 · Make your character (ChatGPT, ~30 min)

Use the two prompts in **PROMPTS.md → section A**.

1. Open ChatGPT → attach a clear front-facing photo → paste **Prompt 01** → download the result as `my_3d_character.png`.
2. New message → attach `my_3d_character.png` → paste **Prompt 02** → download the 3×3 grid as `character_sheet.png`.
3. Check the grid: the shoulders must sit in the same spot in all nine panels, and the middle panel must look straight at you. If not, regenerate.

---

## Phase 2 · Run the starter on your computer (~10 min)

1. Unzip `portfolio-starter.zip` somewhere easy, e.g. `Documents\portfolio`.
2. In PowerShell:
   ```
   cd $HOME\Documents\portfolio
   npm install
   npm run dev
   ```
3. Open http://localhost:3000 in your browser. You'll see a placeholder head that follows your cursor. Press `Ctrl + C` in PowerShell to stop it later.
4. Put your CV at `public\resume.pdf` and your CV-notes document in the `source` folder (e.g. `source\cv-notes.docx`).
   Your 9 character poses are already in `public\character\`, so you don't need to do anything with the sheet.

---

## Phase 3 · Install the skills (the 3 you need from the article)

From the article, you only need **one designer, one animator, one reviewer**. Skip the rest.

| Role | Pick | Why this one for you |
|---|---|---|
| Designer | **Hallmark** | Offers 3 looks and waits for your pick, never invents numbers (important for a DS portfolio) |
| Animator | **GSAP skills** (official) | Scroll reveals + smooth entrance; your one big "moving moment" is already the character |
| Reviewer | **unslop-anything** | Gives a score out of 24 and removes AI-made tells |

Skip: genjutsu, Three.js skills (you don't need real 3D — the 9-pose trick is lighter and smoother), UI UX Pro Max, Superdesign, Taste, Impeccable. More skills = more conflicting opinions.

In PowerShell, inside the portfolio folder:
```
npx skills add nutlope/hallmark -g
npx skills add greensock/gsap-skills
```
(If one asks "Ok to proceed? (y)", type `y` and Enter.)
`unslop-anything` you run at the end with `npx unslop-anything`.

**Restart Claude Code after installing** (type `/exit`, then `claude` again) so it sees the skills.
Alternative if a command fails: start `claude` and paste
`Install this skill for me and guide me through it: https://github.com/Nutlope/hallmark`

---

## Phase 4 · Build with Claude Code

In the portfolio folder run `claude`, then paste the prompts in **PROMPTS.md → section B**, one at a time, in order:

1. Look around (no changes)
2. Fill in your content from your CV + notes
3. Hallmark → pick one of the three directions (themes are kept)
4. GSAP → polish only, one moving moment
5. unslop review → treat
6. Final build + check both themes at 4 screen widths

After each step, look at http://localhost:3000 (`npm run dev` in a second PowerShell window). If you don't like a step, tell Claude Code "undo that".

Your job between steps (Claude can't do this for you):
- Replace every `[placeholder]` in `content/portfolio.ts` with true facts.
- Put one real chart per project in `public/projects/` and set `image: "/projects/name.png"`.
- Make sure every metric is one you can explain in an interview.

---

## Phase 5 · Put it on GitHub and Vercel (~10 min)

1. On github.com: top-right **+** → **New repository** → name `portfolio` → **Public** → don't tick README → **Create repository**.
2. In PowerShell, in the folder (replace USERNAME):
   ```
   git init
   git add .
   git commit -m "First version of my portfolio"
   git branch -M main
   git remote add origin https://github.com/USERNAME/portfolio.git
   git push -u origin main
   ```
   A browser window asks you to sign in to GitHub the first time — approve it.
3. On vercel.com: **Add New… → Project** → find `portfolio` → **Import** → leave everything as detected (Framework: Next.js) → **Deploy**.
4. ~1 minute later you get a link like `portfolio-xyz.vercel.app`. That's live.
5. Nicer address: Project → **Settings → Domains** → type `yourname.vercel.app` (if free) → Add. Or buy a domain and add it there.
6. From now on, every `git push` redeploys automatically. Quick loop:
   ```
   git add .
   git commit -m "what you changed"
   git push
   ```

---

## Before you share the link
- Open it on your phone. The character should follow your finger when you touch the screen.
- Run Lighthouse: Chrome → right-click → Inspect → **Lighthouse** tab → Analyze. Ask Claude Code to fix anything under 90.
- Put the link on LinkedIn (Featured), GitHub profile README and your CV header.
