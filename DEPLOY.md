# Savini Nisansala — Script Writer (Vite + vanilla JS)

A Vite + vanilla JavaScript + plain CSS + HTML portfolio for **Savini Nisansala,
script writer only** — no editor, no video editing, no showreel, no editing tools.
Converted faithfully from the single-file `script-writer` template: same sections,
copy, sample scripts and interactions, rebuilt as a Vite project.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # outputs dist/
npm run preview    # preview the production build
```

## Deploy to Vercel

```bash
npm run build
```

Then deploy the `dist/` folder (drag-and-drop on vercel.com, or `vercel --prod`
with the Vercel CLI, or import this repo on Vercel with the default Vite settings).
No environment variables are needed.

## Structure

- `index.html` — page entry (all sections, fonts via Google Fonts)
- `src/main.js` — all behaviour: theme toggle, typewriter hooks, animated stats,
  filterable scripts + detail modal, story-arc stepper, retention chart switcher,
  Script Lab tabs + copy, brief builder. The hook generator was removed on
  2026-12-13 — no hook generator remains on the site.
- `src/style.css` — all styling, plain CSS, light/dark themes
- `public/hero.webp` — hero illustration (annotated script pages, pen, typewriter)

## Replace before publishing

- **Contact email:** `your-email@example.com` in `src/main.js`
  (brief builder mailto) and in `index.html` — swap for Savini's real address.
- **Sample content (labelled "Sample" on the page):** the 6 sample scripts,
  stats (120+ scripts, 48 hooks, 4 formats, 3s), bio ("Bio is sample copy"),
  the 3 sample testimonials, and the 3 sample scripts in Script Lab.
  Replace with her real work, numbers, bio and quotes.
- **Hero image:** `public/hero.webp` can be swapped for her own image.
- **Photo of Savini:** her real photo is in place as `public/savini-photo.jpg`
  (the supplied photo, unchanged) and shows in both the hero and the new
  About Me centre column, framed 4:5 with `object-fit: cover` and
  `object-position: 50% 10%` so her head stays fully in frame. To swap it,
  replace that one file in `public/` with the same filename (portrait, JPG)
  — no code change needed. If the file is ever missing, each frame falls back
  to her initials "SN" and "Add Savini's photo here".
- **Removed 2026-12-13:** the hook generator (its form, controls and code) was
  removed completely. Script Lab keeps its 3 sample scripts with copy buttons.
