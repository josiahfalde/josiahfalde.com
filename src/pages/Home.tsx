import { Link } from "react-router-dom";
import ClinicSchematic from "../components/ClinicSchematic";
import Contour from "../components/Contour";
import PhotoSlot from "../components/PhotoSlot";
import Reveal from "../components/Reveal";
import SiteCard from "../components/SiteCard";

export default function Home() {
  return (
    <>
      {/* Hero: the map owns the first screen. */}
      <section aria-label="Introduction" className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 text-navy [mask-image:linear-gradient(to_bottom,black_55%,transparent_100%)]"
        >
          <Contour className="h-full w-full" />
        </div>

        <div className="relative mx-auto grid min-h-[calc(100svh-3.5rem)] max-w-content items-center gap-10 px-5 pb-16 pt-10 sm:px-8 lg:grid-cols-[1.35fr_1fr] lg:gap-16 lg:py-14">
          <div>
            <h1 className="font-serif text-6xl leading-[0.95] tracking-tight sm:text-7xl md:text-8xl">
              Josiah Falde
            </h1>
            <p className="mt-6 max-w-md font-serif text-lg italic leading-relaxed text-ink sm:text-xl">
              Engineering gave me the foundation; medicine gives it a purpose.
            </p>
          </div>
          <PhotoSlot
            src="/photos/headshot.jpg"
            alt="Portrait of Josiah Falde"
            className="aspect-[4/5] w-full max-w-[15rem] sm:max-w-xs lg:max-w-sm lg:justify-self-end"
          />
        </div>

        <p className="pointer-events-none absolute bottom-4 right-5 hidden font-mono text-[11px] text-ink-faint sm:right-8 md:block">
          Cayes-Jacmel, Haiti. 100 m contours from 30 m SRTM.
        </p>
      </section>

      {/* Who */}
      <section aria-label="About" className="mx-auto max-w-content px-5 pt-6 sm:px-8">
        <Reveal>
          <div className="grid items-start gap-6 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
            <p className="font-serif text-2xl leading-snug tracking-tight sm:text-3xl">
              I&rsquo;m a mechanical engineering graduate and aspiring osteopathic physician.
            </p>
            <div className="lg:pt-1.5">
              <p className="max-w-xl leading-relaxed text-ink-soft">
                I&rsquo;ve translated in mobile medical clinics across Haiti and the Dominican
                Republic since 2018 and served as first assist in a rural Haitian operating room.
                Now back in the classroom finishing prerequisite coursework and applying to
                osteopathic medical schools.
              </p>
              <Link
                to="/story"
                className="mt-7 inline-block rounded-md bg-navy px-5 py-2.5 text-sm font-medium text-paper transition-colors hover:bg-ink"
              >
                Read the story
              </Link>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Built */}
      <section aria-label="Built" className="mx-auto mt-24 max-w-content px-5 sm:mt-28 sm:px-8">
        <Reveal>
          <h2 className="font-serif text-3xl tracking-tight sm:text-4xl">What I&rsquo;ve built</h2>
        </Reveal>
        <div className="mt-10 grid gap-x-8 gap-y-14 md:grid-cols-2">
          <Reveal>
            <SiteCard
              src="/work/referdpc.jpg"
              alt="ReferDPC home page: cash prices for scans, labs and surgery, with a map of the United States dotted with providers"
              name="ReferDPC"
              meta="referdpc.com"
              href="https://referdpc.com/"
            >
              Cash prices for scans, labs and surgery, and direct primary care clinics in all 50
              states.
            </SiteCard>
          </Reveal>
          <Reveal delay={80}>
            <SiteCard
              visual={<ClinicSchematic />}
              name="Parakaleo EMR"
              meta="Live demo"
              href="https://parakaleoemr.josiahfalde.com/"
            >
              Offline charting on iPads and a Raspberry Pi, so clinic patients in Haiti and the
              Dominican Republic keep a lasting medical record.
            </SiteCard>
          </Reveal>
        </div>
        <Reveal>
          <p className="mt-12">
            <Link to="/projects" className="font-medium text-navy transition-colors hover:text-ink">
              All projects
            </Link>
          </p>
        </Reveal>
      </section>
    </>
  );
}
