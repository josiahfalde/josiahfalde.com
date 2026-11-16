import { lazy, Suspense, useState, type KeyboardEvent } from "react";
import type { GlobePlace } from "../components/Globe";
import Mark from "../components/Mark";
import PageHeader from "../components/PageHeader";
import PhotoSlot from "../components/PhotoSlot";

// d3-geo and the coastline data only load on this page.
const Globe = lazy(() => import("../components/Globe"));

interface Place extends GlobePlace {
  name: string;
  when: string;
  note: string;
  /**
   * Root-relative photo path (public/photos/...). Leave it out until there is
   * a real shot; the place then reads as text only, never as an empty frame.
   * See public/photos/README.md for the drop-in slots.
   */
  photo?: { src: string; alt: string; portrait?: boolean };
}

/** The route on the globe is drawn from here to whichever place is selected. */
const HOME = "haiti";

const PLACES: Place[] = [
  {
    id: "haiti",
    name: "Haiti",
    label: "Haiti",
    when: "Home base",
    lon: -72.53,
    lat: 18.23,
    side: "left",
    note: "More home than a place I have been, and the place I am always glad to get back to. My family’s ministry is based in southern Haiti.",
    photo: {
      src: "/photos/photography/01.jpg",
      alt: "Sunrise over the Haitian coast, a boat cutting toward cliffs",
    },
  },
  {
    id: "dominican-republic",
    name: "Dominican Republic",
    label: "Dominican Republic",
    when: "Since 2021",
    lon: -70.3,
    lat: 18.9,
    note: "The other half of the island, and a place I have come to love: mobile clinics and church plants with Parakaleo, translating between patients and providers, and a lot of good days in between.",
    photo: {
      src: "/photos/clinic.jpg",
      alt: "Josiah preaching at a church plant during a medical clinic in the Dominican Republic",
      portrait: true,
    },
  },
  {
    id: "states",
    name: "44 states and counting",
    label: "44 states",
    when: "Deputation",
    lon: -98.5,
    lat: 39.5,
    note: "Most of these came on deputation, traveling with my family from church to church to raise support for the work in Haiti. Long drives, a lot of the country seen through a windshield, and I would do it all again.",
  },
  {
    id: "norway",
    name: "Norway",
    label: "Norway",
    when: "Summer 2026",
    lon: 8.5,
    lat: 61.5,
    note: "The trip I took right after graduating, a senior trip of sorts. It did not disappoint.",
  },
  {
    id: "alaska",
    name: "Alaska",
    label: "Alaska",
    when: "Senior trip",
    lon: -150.5,
    lat: 63.5,
    side: "left",
    note: "My high school senior trip, and still one of my favorites.",
  },
  {
    id: "spain-france",
    name: "Spain and France",
    label: "Spain & France",
    when: "Sibling trip",
    lon: 0.5,
    lat: 43.0,
    note: "Madrid, up to Santander, over the border to Biarritz, and plenty of stops in between, with a visit to missionary friends we love in Spain along the way.",
  },
];

/** A drawn arrow on the Mark grid (stroke 1.5, round caps). */
function Arrow({ back = false }: { back?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`transition-transform duration-150 motion-reduce:transition-none ${
        back
          ? "group-hover:-translate-x-0.5 group-active:-translate-x-1.5"
          : "group-hover:translate-x-0.5 group-active:translate-x-1.5"
      }`}
    >
      {back ? (
        <path d="M20 12H4.5M10.5 5.5 4 12l6.5 6.5" />
      ) : (
        <path d="M4 12h15.5M13.5 5.5 20 12l-6.5 6.5" />
      )}
    </svg>
  );
}

export default function Places() {
  // `seq` bumps on every pick so the globe flies back even to the place already selected.
  const [sel, setSel] = useState({ id: HOME, seq: 0 });
  const [hovered, setHovered] = useState<string | null>(null);
  const index = Math.max(
    0,
    PLACES.findIndex((p) => p.id === sel.id),
  );
  const place = PLACES[index];

  const select = (id: string) => setSel((s) => ({ id, seq: s.seq + 1 }));
  const step = (by: number) =>
    select(PLACES[(index + by + PLACES.length) % PLACES.length].id);

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (e.key === "ArrowRight") step(1);
    else if (e.key === "ArrowLeft") step(-1);
    else return;
    e.preventDefault();
  };

  const stepButton =
    "group flex h-11 w-11 items-center justify-center text-navy/60 transition-colors hover:text-navy active:text-navy";

  return (
    <>
      <PageHeader mark="globe" title="Where I’ve been" />

      <section
        aria-label="Globe and places"
        onKeyDown={onKeyDown}
        className="mx-auto max-w-content px-5 sm:px-8"
      >
        <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1.62fr)_minmax(0,1fr)] lg:gap-14">
          {/* Sized off the viewport height too, so the globe and the selected place share the first screen. */}
          <div>
            <div className="mx-auto w-full max-w-[max(17rem,calc(100svh-17rem))] lg:-mt-2">
              <Suspense
                fallback={
                  <div
                    aria-hidden="true"
                    className="aspect-square w-full rounded-full bg-raised"
                  />
                }
              >
                <Globe
                  places={PLACES}
                  active={place.id}
                  seq={sel.seq}
                  home={HOME}
                  highlight={hovered}
                  onSelect={select}
                />
              </Suspense>
            </div>
            <nav aria-label="Places" className="mt-5 lg:mt-8">
              <ol className="-mx-2 grid grid-cols-2 sm:flex sm:flex-wrap sm:justify-center sm:gap-x-6">
                {PLACES.map((p) => {
                  const on = p.id === place.id;
                  return (
                    <li key={p.id}>
                      <button
                        type="button"
                        onClick={() => select(p.id)}
                        onPointerEnter={(e) =>
                          e.pointerType === "mouse" && setHovered(p.id)
                        }
                        onPointerLeave={() => setHovered(null)}
                        onFocus={() => setHovered(p.id)}
                        onBlur={() => setHovered(null)}
                        aria-current={on ? "true" : undefined}
                        className="group flex min-h-11 items-center gap-2.5 px-2 text-left"
                      >
                        <Mark
                          name="station"
                          size={16}
                          className={
                            on
                              ? "text-navy"
                              : "text-navy/40 transition-colors group-hover:text-navy"
                          }
                        />
                        <span
                          className={`font-serif text-lg leading-none tracking-tight ${
                            on
                              ? "text-ink"
                              : "text-ink-faint transition-colors group-hover:text-navy"
                          }`}
                        >
                          {p.name}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </nav>
          </div>

          <div className="relative lg:pt-12">
            <div className="absolute -right-2.5 top-0 flex lg:top-12">
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="Previous place"
                className={stepButton}
              >
                <Arrow back />
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label="Next place"
                className={stepButton}
              >
                <Arrow />
              </button>
            </div>

            <div aria-live="polite">
              <div className="min-h-11 pr-24">
                <h2 className="font-serif text-3xl leading-[1.15] tracking-tight sm:text-4xl">
                  {place.name}
                </h2>
                <p className="mt-2 font-mono text-xs text-ink-faint">
                  {place.when}
                </p>
              </div>
              <p className="mt-5 max-w-md leading-relaxed text-ink-soft">
                {place.note}
              </p>
              {place.photo && (
                <PhotoSlot
                  key={place.photo.src}
                  src={place.photo.src}
                  alt={place.photo.alt}
                  className={`mt-6 ${place.photo.portrait ? "aspect-[3/4] w-52" : "aspect-[4/3] w-full max-w-md"}`}
                />
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
