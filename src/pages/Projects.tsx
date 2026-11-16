import PageHeader from "../components/PageHeader";
import Reveal from "../components/Reveal";
import SiteCard, { Ext } from "../components/SiteCard";
import ClinicSchematic from "../components/ClinicSchematic";

const BUTTON =
  "inline-flex items-center rounded-md bg-navy px-5 py-2.5 text-sm font-medium text-paper transition-colors hover:bg-ink";

export default function Projects() {
  return (
    <>
      <PageHeader mark="cairn" title="Projects" />

      <div className="mx-auto max-w-content px-5 sm:px-8">
        {/* ReferDPC */}
        <Reveal>
          <article className="grid items-center gap-8 lg:grid-cols-[1.35fr_1fr] lg:gap-14">
            <a
              href="https://referdpc.com/"
              target="_blank"
              rel="noopener"
              aria-label="Open referdpc.com"
              className="block overflow-hidden rounded-md ring-1 ring-ink/10 shadow-[0_6px_14px_-10px_rgb(var(--c-navy)/0.45)]"
            >
              <img
                src="/work/referdpc.jpg"
                alt="ReferDPC home page: cash prices for scans, labs and surgery, with a map of the United States dotted with providers"
                width={1600}
                height={1000}
                className="block h-auto w-full"
              />
            </a>
            <div>
              <h2 className="font-serif text-3xl tracking-tight sm:text-4xl">ReferDPC</h2>
              <p className="mt-5 leading-relaxed text-ink-soft">
                Cash prices for scans, labs and surgery in all 50 states, as posted by each
                hospital, clinic and imaging center, next to a directory of direct primary care
                clinics. I built it so patients and their doctors can see what a referral costs
                before they book it.
              </p>
              <p className="mt-6">
                <a href="https://referdpc.com/" target="_blank" rel="noopener" className={BUTTON}>
                  referdpc.com
                  <Ext className="ml-2" />
                </a>
              </p>
            </div>
          </article>
        </Reveal>

        {/* Parakaleo EMR */}
        <Reveal>
          <article className="mt-24 grid items-center gap-8 sm:mt-28 lg:grid-cols-[1fr_1.35fr] lg:gap-14">
            <div className="lg:order-1">
              <h2 className="font-serif text-3xl tracking-tight sm:text-4xl">Parakaleo EMR</h2>
              <p className="mt-5 leading-relaxed text-ink-soft">
                An offline-first medical charting system for rural mobile clinics: iPads talking to
                a Raspberry Pi local server, fully functional with zero internet. Built with my
                sister, a nurse, and my brother, a cybersecurity specialist.
              </p>
              <p className="mt-3 leading-relaxed text-ink-soft">
                It travels with the mobile clinics{" "}
                <a href="https://parakaleo.com" className="font-medium text-navy hover:text-ink">
                  Parakaleo International
                </a>{" "}
                brings to rural Haiti and the Dominican Republic, giving patients a lasting medical
                history for the first time.
              </p>
              <p className="mt-6">
                <a
                  href="https://parakaleoemr.josiahfalde.com/"
                  target="_blank"
                  rel="noopener"
                  className={BUTTON}
                >
                  Try the demo
                  <Ext className="ml-2" />
                </a>
              </p>
            </div>
            <div className="flex items-center justify-center rounded-md bg-raised p-6 sm:p-10 lg:order-2">
              <ClinicSchematic />
            </div>
          </article>
        </Reveal>

        {/* Everything else, smaller */}
        <div className="mt-24 grid gap-x-8 gap-y-12 sm:mt-28 sm:grid-cols-2 lg:grid-cols-3">
          <Reveal>
            <SiteCard
              src="/work/gr8-housing.jpg"
              alt="Section Gr-8 Housing site: the house, solar array and shed drawn as an orange, blue and red point cloud"
              name="Section Gr-8 Housing"
              href="https://gr8.josiahfalde.com/"
            >
              My senior design project: I led ten other engineers through an off-grid house for a
              family of five.
            </SiteCard>
          </Reveal>
          <Reveal delay={80}>
            <SiteCard
              src="/work/flywheel.jpg"
              alt="Flywheel dashboard with realized premium, win rate, annualized yield, and a cumulative premium chart"
              name="Flywheel"
              href="https://flywheel.josiahfalde.com/"
            >
              Options premium analytics for the Wheel strategy. I built it to run my own portfolio.
            </SiteCard>
          </Reveal>
          <Reveal delay={160}>
            <SiteCard
              src="/work/farescout.jpg"
              alt="FareScout home page with a flight search, fare stats, and a route map"
              name="FareScout"
              href="https://farescout-app.vercel.app/"
            >
              Flight-deal scanner for East Coast departures to Europe and Asia.
            </SiteCard>
          </Reveal>
        </div>

        <Reveal>
          <p className="mt-16 text-sm text-ink-faint">
            I also build websites for small businesses, at{" "}
            <a href="https://josiahfaldeweb.com" className="font-medium text-navy hover:text-ink">
              josiahfaldeweb.com
            </a>
            .
          </p>
        </Reveal>
      </div>
    </>
  );
}
