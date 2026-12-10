# josiahfalde.com

Personal site for Josiah Falde: mechanical engineering graduate and aspiring
osteopathic physician (never call him an EMT anywhere on the site; owner's rule,
2026-10-27). Multi-page (since 2026-09-01). The unifying narrative is
"engineer heading into medicine"; the thesis line ("Engineering gave me the
foundation; medicine gives it a purpose.") is the one sentence deliberately
shared with his AACOMAS personal statement. Do NOT copy any other sentence from
that essay onto this site.

## Stack and commands

- Vite + React 18 + TypeScript + Tailwind CSS 3 + react-router-dom 7. Static,
  no backend, no webfonts.
- Analytics (added 2026-09-04) live in `index.html` between
  `<!-- analytics:start -->` / `<!-- analytics:end -->`, so postbuild copies
  them into every route page: GA4 Measurement ID `G-L4W2ELD7ML` (property
  "josiahfalde.com" under account "Josiah Falde Web Design", stream
  15721872385; enhanced measurement handles SPA route changes) and Microsoft
  Clarity project `yd9q9t184q`. Custom GA4 events on contact links:
  email_click, call_click, linkedin_click, instagram_click (params link_text,
  link_url, page_path). Keep the block when editing the template.
- `npm run dev` dev server (client routing works out of the box)
- `npm run build` = `tsc && vite build && node scripts/postbuild.mjs`. The
  postbuild step writes `dist/<route>/index.html` for every entry in
  `src/routes.json` with that page's title/description/canonical/OG baked in,
  plus `dist/404.html`, so GitHub Pages serves every page with a 200.
- `npm run deploy` builds then publishes `dist/` to the `gh-pages` branch
  (apex domain via `public/CNAME`). For simple owner-requested fixes, deploy
  right after verifying (owner's standing instruction, 2026-09-02); pause only
  for big unseen redesigns or anything risky.

## Structure

```
index.html             base meta/OG tags (rewritten per route at build), pre-paint theme script
scripts/postbuild.mjs  per-route static HTML + 404.html
public/
  CNAME, favicon.svg, og.jpg (link-preview card; redraw with `python scripts/og.py`)
  photos/              drop-in photo slots, see photos/README.md
  work/                screenshots of live sites and apps (1600x1000 jpg; phone shots 780x1688)
src/
  routes.json          THE route manifest: path, nav name, mark, title, description, blurb.
                       Nav, Footer, Seo, NotFound and postbuild all read it.
  data/contours.ts     generated contour paths (see Signature below); do not hand-edit
  index.css            design tokens (CSS vars), reveal motion, print styles
  App.tsx              routes: / story experience projects hobbies places resume contact
                       (/medicine and /engineering merged into /experience 2026-11-16, old URLs redirect;
                       /sites redirects to /projects; /websites -> josiahfaldeweb.com; * = NotFound)
  components/          Nav (desktop links from lg, Menu panel below), Footer, PageHeader, Mark (symbol set),
                       Contour (the map), Globe (/places, lazy-loaded), PhotoSlot, SiteCard (+ Ext arrow, optional drawn `visual`),
                       ClinicSchematic (Parakaleo EMR figure, used on / and /projects),
                       Reveal, Seo, ThemeToggle
  pages/               one file per route; content lives inline
```

Adding a page: add an entry to `src/routes.json`, a file in `src/pages/`, and
a `<Route>` in `App.tsx`. Everything else picks it up.

## Design system

- **Signature**: a real topographic map. `src/data/contours.ts` holds 100 m
  contours of the hills above Cayes-Jacmel (southeastern Haiti, window
  18.17-18.47 N, 72.70-72.10 W; the town sits on the coast at the bottom,
  right of center) derived from SRTM 30 m elevations via OpenTopoData; index
  contours every 500 m. Owner moved it here from the Massif de la Hotte on
  2026-09-04.
  It fills the home hero (fading out at the bottom) and stands in for missing
  photos in `PhotoSlot`. Regenerate only if the window changes.
- **Marks**: `Mark.tsx` is the site's own symbol set (summit, station,
  structure, cairn, hex, viewpoint, globe, flag, pin), one per page, drawn like
  survey marks. No icon packs.
- **Globe** (`/places`; rebuilt 2026-11-16): an orthographic globe in the same map
  language, drawn to a canvas (d3-geo + Natural Earth 1:110m land from
  `world-atlas`; topojson-client). The globe is the page: one place shows at a
  time beside it (name, when-line, note, photo), picked from a mark, the index
  line under the globe, the prev/next arrows or Left/Right keys. Drag spins it
  with momentum; a vertical swipe on a phone still scrolls the page
  (`touch-action: pan-y`). Faint lines run from Haiti to every place and a
  dotted route draws to the selected one. No zoom (110m coastlines) and no
  state shading. Places, copy and photos live in `src/pages/Places.tsx`;
  entries without photos render as text only (see public/photos/README.md).
- **Palette** (CSS vars in `src/index.css`, RGB triplets consumed by Tailwind
  as `paper/raised/ink/ink-soft/ink-faint/line/navy`): warm paper + ink with
  blueprint navy `#1D3A57` as the SINGLE accent (owner's call 2026-09-02: the
  old copper/orange accent is gone; do not reintroduce a second accent color).
  Dark theme is a warm charcoal (`#161411`), navy becomes steel blue.
  Use token classes only, never hex, so both themes stay correct.
- **Type**: system serif stack (Iowan Old Style / Palatino / Georgia) for
  display, system sans for body, monospace only for genuine data (dates,
  places, the map caption). The ClinicSchematic labels are sans (redrawn
  2026-10-26 as a star sketch). No tracked-out uppercase labels.
- **Surfaces**: no hairline-bordered cards, no pill chips, no dividers as
  decoration. Structure comes from spacing, tonal `bg-raised` panels, and the
  screenshots themselves (`SiteCard`: crisp `ring-ink/10` edge + one tight
  navy-tinted downward shadow).
- **Motion**: `Reveal` slides up on scroll (translate only; content is always
  visible), disabled under `prefers-reduced-motion`.
- **Print**: `/resume` prints as a plain document (`@media print` in index.css,
  `print:` classes in Resume.tsx).
- Design law: invoke the `antislop` skill (~/.claude/skills/antislop) before any UI work and check new work against it.

## Content rules (owner's explicit choices)

- **Keep it short** (owner, 2026-11-16: "too much wording, overwhelming"). Each
  fact has one home; other pages link to it instead of retelling it. Page
  titles are plain labels (Story, Experience, Projects), not slogans. Home has
  no stats row and no page index (the nav already lists the pages).
- **Projects order** (owner, 2026-11-16): ReferDPC and Parakaleo EMR lead, large,
  on / and /projects. Gr-8, Flywheel and FareScout sit in a small row below.
  Vaultfall and Macro Tracker are off the site. ReferDPC copy states no counts
  (they change with every data build) and no plans or prices.

- Contact = `josiahfalde@proton.me` + LinkedIn + personal Instagram
  (`@josiahfalde`, added 2026-09-04) on personal pages. The music account
  `@josiahfalde_music` lives only in the piano section of /hobbies. Never
  street address, GPA, GitHub links, or resume PDFs. No phone number anywhere
  on this site.
- Status phrasing (updated 2026-09-10, MCAT already taken): "back in the
  classroom finishing prerequisite coursework and applying to osteopathic
  medical schools". Never call it a "gap year" (owner: it sounds idle; he is
  taking classes). No application-cycle specifics, test dates, or scores.
- `/places` tone (owner, 2026-09-10): warm and glad, never a brag list and never
  flat. He wants it to show how much fun he has traveling ("currently it reads
  like I'm bored of those places" was his note on the first draft). Still plain
  register, no gushing.
  Frame the travel as coming with the ministry work (deputation across 44
  states, Haiti, the DR) plus a few trips for their own sake. Facts only: Norway
  = summer 2026 right after graduating; Alaska = high school senior trip; Spain
  and France = one sibling trip (lean on the siblings, not "for fun"). Do not invent towns, dates, or details.
- Drone delivery is a clearly labeled future aspiration, not a project.
- Facts only from his resumes and his corrections. Do not invent numbers.
  Timeline for context (owner, 2026-09-10; keep it quiet, never spell it out):
  first Haiti trip 2017, translating in medical clinics since 2018, Dominican
  Republic work began 2021.
- No em dashes anywhere in copy. Plain, factual, middle register.
- **The web design business is NOT on this site** (split 2026-10-26, after
  feedback that one site was speaking to admissions committees and to
  home-service clients at once). It lives at https://josiahfaldeweb.com
  (static site in `SmallBizSites/sites/josiah-falde-web-design`): portfolio,
  plans, add-ons, phone. Here it gets one quiet outbound line each on /projects
  and /contact plus the resume entry, nothing more. The home page stays on
  medicine and engineering. `/websites` redirects there (postbuild writes a
  meta-refresh page; a Cloudflare redirect rule 301s it). New live client
  sites go on the business site's portfolio, not here.
