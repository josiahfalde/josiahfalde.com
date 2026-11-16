import PageHeader from "../components/PageHeader";
import PhotoSlot from "../components/PhotoSlot";
import Reveal from "../components/Reveal";

function Item({
  when,
  title,
  children,
  large = false,
}: {
  when: string;
  title: string;
  children: React.ReactNode;
  large?: boolean;
}) {
  return (
    <div>
      <h3 className={`font-serif tracking-tight ${large ? "text-2xl sm:text-3xl" : "text-2xl"}`}>{title}</h3>
      <p className="mt-2 font-mono text-xs text-ink-faint">{when}</p>
      <p className="mt-4 max-w-md leading-relaxed text-ink-soft">{children}</p>
    </div>
  );
}

export default function Experience() {
  return (
    <>
      <PageHeader mark="station" title="Experience" />

      <div className="mx-auto max-w-content px-5 sm:px-8">
        {/* Medicine */}
        <section aria-labelledby="medicine">
          <h2 id="medicine" className="scroll-mt-24 font-serif text-4xl tracking-tight text-navy">
            Medicine
          </h2>

          <Reveal>
            <article className="mt-10 grid items-center gap-8 lg:grid-cols-[1.3fr_1fr] lg:gap-14">
              <PhotoSlot
                src="/photos/surgical.jpg"
                alt="Josiah in scrubs assisting during a procedure at Emmanuel Medical Center, Haiti"
                label="Emmanuel Medical Center"
                className="aspect-[16/10]"
              />
              <Item large title="Surgical first assist" when="Summer 2024, Emmanuel Medical Center, Haiti">
                First assist in 40+ surgeries: hernia repairs, lipoma removals, and a laparotomy
                with bowel resection.
              </Item>
            </article>
          </Reveal>

          <Reveal>
            <article className="mt-16 grid items-center gap-8 sm:mt-20 lg:grid-cols-[1fr_1.3fr] lg:gap-14">
              <div className="space-y-10 lg:order-1">
                <Item large title="Medical translator" when="2018 to present, Haiti and the Dominican Republic">
                  Translated in Haitian Creole for physicians, PAs, and NPs across 15+ rural mobile
                  clinics.
                </Item>
                <Item title="Clinical shadowing" when="Baptist Healthcare, Pensacola, FL">
                  40+ hours shadowing Dr. Matthew Butters.
                </Item>
              </div>
              <PhotoSlot
                src="/photos/translator.jpg"
                alt="Josiah, stethoscope around his neck and notebook in hand, listening to a patient during a consultation in a mobile clinic tent"
                label="Mobile clinic"
                className="aspect-[16/10] lg:order-2"
              />
            </article>
          </Reveal>

        </section>

        {/* Engineering */}
        <section aria-labelledby="engineering" className="mt-24 sm:mt-32">
          <h2 id="engineering" className="scroll-mt-24 font-serif text-4xl tracking-tight text-navy">
            Engineering
          </h2>

          <Reveal>
            <article className="mt-10 grid items-center gap-8 lg:grid-cols-[1fr_1.3fr] lg:gap-14">
              <div className="space-y-10">
                <Item large title="B.S. Mechanical Engineering" when="2022 to 2026, Pensacola Christian College">
                  ABET-accredited, graduated May 2026. Passed the Fundamentals of Engineering exam.
                </Item>
                <Item title="Capstone: first place" when="2025 to 2026">
                  Led the team that designed a fully off-grid home, awarded first place among
                  capstone projects.{" "}
                  <a
                    href="https://gr8.josiahfalde.com/"
                    target="_blank"
                    rel="noopener"
                    className="font-medium text-navy hover:text-ink"
                  >
                    See the house
                  </a>
                  .
                </Item>
              </div>
              <div className="grid grid-cols-[5fr_3fr] gap-3 sm:gap-4">
                <PhotoSlot
                  src="/photos/capstone-team.jpg"
                  alt="Eight of the eleven Section GR-8 capstone engineers in suits, holding first-place certificates"
                  label="Section GR-8"
                  className="aspect-[4/3]"
                />
                <PhotoSlot
                  src="/photos/capstone-presenting.jpg"
                  alt="Josiah presenting the capstone project's financial and power budget allocations"
                  label="Defense"
                  imgClassName="object-[center_40%]"
                  className="h-full"
                />
              </div>
            </article>
          </Reveal>

          <Reveal>
            <div className="mt-16 grid gap-12 sm:mt-20 sm:grid-cols-2 sm:gap-14">
              <Item title="Electrathon vehicle: electrical system" when="Aug 2024 to May 2025, first place">
                Designed the vehicle&rsquo;s electrical system end to end: battery configuration,
                wiring layout, and safety features.
              </Item>
              <Item title="Hospital scale models" when="Summer 2025, Haiti">
                Modeled the hospital being built in the mountains of Haiti in SolidWorks, then
                3D-printed miniature scale replicas of it.
              </Item>
            </div>
          </Reveal>
        </section>
      </div>
    </>
  );
}
