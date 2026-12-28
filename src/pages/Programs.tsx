import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, Clock, MessageCircle } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { DiscoveryCallBand } from "@/components/shared/DiscoveryCallBand";
import { ProgramPrice } from "@/components/shared/ProgramPrice";
import { SectionWrapper } from "@/components/shared/SectionWrapper";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { Reveal } from "@/components/shared/Reveal";
import { CardRail } from "@/components/shared/CardRail";
import { AreasOfFocus } from "@/components/home/AreasOfFocus";
import { BriefFaq } from "@/components/home/BriefFaq";
import { FinalCta } from "@/components/home/FinalCta";
import {
  programEnquiryUrl,
  programGroups,
  programsCopy,
  clientJourney,
  clientJourneyCopy,
  briefBrand,
  type Program,
  type ProgramGroup,
} from "@/data/content";
import { cn } from "@/lib/utils";

/** The FAQs that are about choosing and running a program. */
const PROGRAM_FAQ_IDS = ["which-program", "blood-tests", "supplements", "online", "whatsapp"];

/**
 * Programs — the one page for everything the practice offers.
 *
 * Two categories, Gut Health and Metabolic Health, each listing its programs
 * with what they include and what they cost. The page opens straight on the
 * choice: the practice asked for the banner above it to go. Every program has
 * its own address (/programs#gut-21-day) for the links on the home page and in
 * the footer. They are never a swipe rail: a choice has to be compared.
 */
export default function Programs() {
  return (
    <>
      <Header overHero={false} />
      <main>
        <SectionWrapper
          id="programs"
          bg="base"
          labelledBy="programs-heading"
          arc="left"
          className="page-top"
        >
          <Reveal className="mx-auto max-w-[720px] text-center">
            <h1
              id="programs-heading"
              className="font-fraunces text-[clamp(2rem,4.2vw,3.25rem)] font-medium leading-[1.12] tracking-[-0.02em] text-text"
            >
              Our Programs
            </h1>
            <p className="fs-sub mt-4 text-text-muted">{programsCopy.subtitle}</p>
          </Reveal>

          <nav
            aria-label="Program categories"
            className="mx-auto mt-8 grid max-w-[460px] grid-cols-2 gap-3"
          >
            {programGroups.map((group) => (
              <a
                key={group.id}
                href={`#${group.id}`}
                className="press inline-flex min-h-[50px] items-center justify-center gap-2 rounded-pill border border-[rgba(var(--primary-rgb),0.32)] bg-surface px-3 text-center font-jakarta text-[14px] font-semibold text-primary-contrast transition-colors hover:bg-primary-soft"
              >
                <group.icon aria-hidden="true" className="h-4 w-4 shrink-0" />
                {group.title}
              </a>
            ))}
          </nav>

          {programGroups.map((group) => (
            <div key={group.id} id={group.id} className="mt-14 scroll-mt-[112px] lg:mt-20">
              <Reveal>
                <h2 className="font-fraunces text-[clamp(1.7rem,3.2vw,2.5rem)] font-medium leading-[1.15] text-text">
                  {group.title}
                </h2>
                <p className="mt-3 max-w-[60ch] font-jakarta text-[15.5px] leading-[1.65] text-text-muted">
                  {group.intro}
                </p>
                <GroupAreas group={group} />
              </Reveal>

              {group.programs.some((program) => program.includes) ? (
                <ul className="m-0 mt-9 flex list-none flex-col gap-7 p-0">
                  {group.programs.map((program) => (
                    <li key={program.id} id={program.id} className="scroll-mt-[112px]">
                      <Reveal>
                        <FullProgram group={group} program={program} />
                      </Reveal>
                    </li>
                  ))}
                </ul>
              ) : (
                <>
                  <h3 className="mt-10 font-fraunces text-[clamp(1.25rem,2vw,1.5rem)] font-medium text-text">
                    Choose your level of support
                  </h3>
                  <ul className="m-0 mt-5 grid list-none gap-5 p-0 sm:grid-cols-2 xl:grid-cols-4">
                    {group.programs.map((program) => (
                      <li key={program.id} id={program.id} className="scroll-mt-[112px]">
                        <article className="flex h-full flex-col rounded-[24px] border border-border bg-surface p-6">
                          <h4 className="font-fraunces text-[1.3rem] font-medium leading-snug text-text">
                            {program.title}
                          </h4>
                          <p className="mb-6 mt-2 font-jakarta text-[14.5px] leading-[1.65] text-text-muted">
                            {program.summary}
                          </p>
                          <div className="mt-auto">
                            <ProgramPrice program={program} />
                            <p className="mb-5 mt-1 font-jakarta text-[13px] text-text-muted">
                              {program.priceNote}
                            </p>
                            <EnquireLink group={group} program={program} />
                          </div>
                        </article>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          ))}

          <DiscoveryCallBand className="mt-12 lg:mt-16" />
        </SectionWrapper>

        {/* ---- the areas of support (formerly a separate page) ---- */}
        <AreasOfFocus />

        {/* ---- how to begin ---- */}
        <SectionWrapper id="how-to-begin" bg="base" labelledBy="begin-heading" texture="contour">
          <SectionHeading
            id="begin-heading"
            align="center"
            eyebrow={clientJourneyCopy.eyebrow}
            title={clientJourneyCopy.title}
            subtitle={clientJourneyCopy.subtitle}
          />

          <CardRail
            ordered
            count={clientJourney.length}
            label="How to begin"
            wrapperClassName="mt-12"
            className="md:grid md:grid-cols-3 md:gap-5 lg:gap-6"
          >
            <Reveal stagger={0.07} childAs="li">
              {clientJourney.map((stage) => (
                <div
                  key={stage.step}
                  className="flex flex-col rounded-[24px] border border-border bg-surface p-7"
                >
                  <span
                    aria-hidden="true"
                    className="mb-6 flex h-[52px] w-[52px] items-center justify-center rounded-full border border-[rgba(var(--primary-rgb),0.28)] bg-primary-soft font-fraunces text-[18px] font-medium text-primary-contrast"
                  >
                    {stage.step}
                  </span>
                  <h3 className="fs-h4 mb-2.5 text-text">{stage.title}</h3>
                  <p className="font-jakarta text-[14.5px] leading-[1.68] text-text-muted">
                    {stage.body}
                  </p>
                </div>
              ))}
            </Reveal>
          </CardRail>

          <Reveal delay={0.12}>
            <div className="mt-10 flex justify-center">
              <Link
                to="/assessment"
                className="press group inline-flex h-14 items-center justify-center gap-2 rounded-pill bg-accent-strong px-8 font-semibold text-on-accent shadow-[0_10px_28px_rgba(var(--accent-rgb),0.26)]"
              >
                {briefBrand.primaryCta}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </Reveal>
        </SectionWrapper>

        <BriefFaq ids={PROGRAM_FAQ_IDS} bg="alt" />

        <FinalCta />
      </main>
      <Footer />
    </>
  );
}

/** The concerns a category covers: plain chips, or named groups of them. */
function GroupAreas({ group }: { group: ProgramGroup }) {
  const labelled = group.areas.some((area) => area.label);
  if (!labelled) {
    return (
      <ul className="m-0 mt-5 flex list-none flex-wrap gap-2.5 p-0" aria-label="Concerns covered">
        {group.areas
          .flatMap((area) => area.items)
          .map((item) => (
            <li
              key={item}
              className="rounded-pill bg-primary-soft px-4 py-2 font-jakarta text-[14px] font-medium text-primary-contrast"
            >
              {item}
            </li>
          ))}
      </ul>
    );
  }
  return (
    <dl className="m-0 mt-6 grid gap-x-8 gap-y-5 rounded-[24px] bg-surface-alt p-6 sm:grid-cols-2 sm:p-8 xl:grid-cols-4">
      {group.areas.map((area) => (
        <div key={area.label}>
          <dt className="font-jakarta text-[15px] font-semibold text-text">{area.label}</dt>
          <dd className="m-0 mt-1.5 font-jakarta text-[14px] leading-[1.65] text-text-muted">
            {area.items.length ? area.items.join(", ") : "Personalised nutrition support"}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function CheckList({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h4 className="mb-4 font-jakarta text-[15px] font-semibold text-text">{title}</h4>
      <ul className="m-0 grid list-none gap-x-6 gap-y-3 p-0 sm:grid-cols-2">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-2.5">
            <span
              aria-hidden="true"
              className="mt-[2px] grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full bg-primary-soft"
            >
              <Check className="h-3 w-3 text-primary" />
            </span>
            <span className="font-jakarta text-[14px] leading-[1.55] text-text">{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function FullProgram({ group, program }: { group: ProgramGroup; program: Program }) {
  return (
    <article
      aria-labelledby={`${program.id}-title`}
      className={cn(
        "grid gap-8 rounded-[28px] border bg-surface p-6 sm:p-9 lg:grid-cols-[5fr_7fr] lg:gap-12 lg:p-11",
        program.signature
          ? "border-[rgba(var(--accent-rgb),0.45)] shadow-[0_20px_56px_rgba(var(--accent-rgb),0.14)]"
          : "border-border",
      )}
    >
      <div className="flex flex-col items-start">
        <span className="inline-flex items-center gap-1.5 rounded-pill bg-primary-soft px-3 py-1 font-jakarta text-[13px] font-semibold text-primary-contrast">
          <Clock aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
          {program.duration}
        </span>
        <h3
          id={`${program.id}-title`}
          className="mt-4 font-fraunces text-[clamp(1.45rem,2.6vw,2rem)] font-medium leading-[1.2] text-text"
        >
          {program.title}
        </h3>
        <p className="mt-3 font-jakarta text-[15px] leading-[1.7] text-text-muted">
          {program.summary}
        </p>
        {program.note && (
          <p className="mt-3 font-fraunces text-[16px] font-medium text-primary-contrast">
            {program.note}
          </p>
        )}
        <div className="mb-6 mt-6">
          <ProgramPrice program={program} />
          <p className="mt-1 font-jakarta text-[13px] text-text-muted">{program.priceNote}</p>
        </div>
        <EnquireLink group={group} program={program} strong />
      </div>

      <div className="flex flex-col gap-8 border-t border-border pt-7 lg:border-l lg:border-t-0 lg:pl-12 lg:pt-0">
        {program.whoFor && <CheckList title="Who can join" items={program.whoFor} />}
        {program.includes && <CheckList title="What you will receive" items={program.includes} />}
      </div>
    </article>
  );
}

/** Opens WhatsApp with this program already named in the message. */
function EnquireLink({
  group,
  program,
  strong = false,
}: {
  group: ProgramGroup;
  program: Program;
  strong?: boolean;
}) {
  return (
    <a
      href={programEnquiryUrl(group, program)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Enquire now about the ${program.title} on WhatsApp`}
      className={cn(
        "press inline-flex h-[52px] w-full items-center justify-center gap-2 rounded-pill px-7 text-[14.5px] font-semibold transition-colors",
        strong
          ? "bg-accent-strong text-on-accent sm:w-auto"
          : "border border-[rgba(var(--primary-rgb),0.32)] text-primary-contrast hover:bg-primary-soft",
      )}
    >
      <MessageCircle aria-hidden="true" className="h-4 w-4" />
      Enquire Now
    </a>
  );
}
