# Photos

Drop image files into this folder with **exactly these filenames** and they will
appear on the site automatically, no code changes needed. Until a file exists,
its slot renders as an intentional graphic panel (monogram / contour motif), so
the site looks finished either way.

## In place (already on the site)

| Filename                  | Where it appears                        |
| ------------------------- | --------------------------------------- |
| `headshot.jpg`            | Home hero, beside the name, 4:5 frame   |
| `clinic.jpg`              | /story, sticky sidebar, 4:5 frame       |
| `capstone-team.jpg`       | /experience, capstone, landscape       |
| `capstone-presenting.jpg` | /experience, capstone, tall frame      |
| `surgical.jpg`            | /experience, surgical first assist, 16:10 |
| `translator.jpg`          | /experience, medical translator, 16:10    |

## Open slots (drop a file and it appears)

| Filename                          | Where it appears                     | Suggested content                        |
| --------------------------------- | ------------------------------------ | ---------------------------------------- |
| `photography/01.jpg` to `06.jpg`  | /hobbies, photography gallery        | Six favorite shots; tiles crop to square (center crop), any orientation works |

## Places page (`/places`)

Each place on `src/pages/Places.tsx` lists its photos in a `photos` array
(root-relative paths). Entries with no photos render as text only, never as an
empty frame, so nothing needs to exist here for the page to look finished.
Suggested home for new shots: `places/<place>-01.jpg` (e.g. `places/norway-01.jpg`),
then add `{ src: "/photos/places/norway-01.jpg", alt: "..." }` to that place.
One wide shot fills the width (crops to about 21:9 on desktop); two sit side by
side at 3:2; three go portrait at 4:5. A single portrait shot (`portrait: true`)
sits beside the note instead. Currently Haiti reuses `photography/01.jpg` and
the Dominican Republic reuses `clinic.jpg`.

## On disk but not displayed (spares)

`portrait-steps.jpg` and `portrait-casual.jpg` are kept here as spare
portraits. They aren't wired to any slot; usable later if a layout spot
opens up (e.g. an About/Contact accent).

## Notes

- `.jpg` extension expected. If you have a `.png`/`.webp`, either rename it or
  update the `src` in the matching page under `src/pages/`.
- The photography gallery reads `photography/01.jpg` through `06.jpg`, zero-
  padded, in display order. Create the `photography/` subfolder on first drop.
  Partial drops are fine: filled tiles show photos, the rest stay contour
  panels.
- Keep files under ~400 KB each (resize to ~1600px on the long edge) so the
  page stays fast.
- After adding photos: `npm run deploy`.
