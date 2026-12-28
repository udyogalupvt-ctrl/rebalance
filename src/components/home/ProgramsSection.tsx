import { Link } from "@tanstack/react-router";
import { ArrowRight, ChevronRight } from "lucide-react";
import { SectionWrapper } from "@/components/shared/SectionWrapper";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { Reveal } from "@/components/shared/Reveal";
import { DiscoveryCallBand } from "@/components/shared/DiscoveryCallBand";
import { ProgramPrice } from "@/components/shared/ProgramPrice";
import { programGroups, programsCopy } from "@/data/content";

/**
 * Programs on the home page: two categories, each listing its programs with
 * duration and price. Every row opens that program on the Programs page, where
 * the full inclusions live.
 */
export function ProgramsSection() {
  return (
    <SectionWrapper id="programs" bg="alt" labelledBy="programs-heading" arc="left">
      <SectionHeading
        id="programs-heading"
        align="center"
        eyebrow={programsCopy.eyebrow}
        title={programsCopy.title}
        subtitle={programsCopy.subtitle}
      />

      <div className="mt-12 grid items-start gap-6 lg:grid-cols-2 lg:gap-8">
        {programGroups.map((group, i) => {
          const Icon = group.icon;
          return (
            <Reveal key={group.id} delay={i * 0.08}>
              <article
                aria-labelledby={`home-${group.id}`}
                className="rounded-[28px] border border-border bg-surface p-6 shadow-[0_10px_30px_rgba(var(--shadow-rgb),0.08)] sm:p-9"
              >
                <div className="flex items-center gap-4">
                  <span
                    aria-hidden="true"
                    className="grid h-12 w-12 shrink-0 place-items-center rounded-[15px] bg-primary-soft"
                  >
                    <Icon className="h-[22px] w-[22px] text-primary" />
                  </span>
                  <h3
                    id={`home-${group.id}`}
                    className="font-fraunces text-[clamp(1.45rem,2.4vw,1.8rem)] font-medium leading-tight text-text"
                  >
                    {group.title}
                  </h3>
                </div>
                <p className="mt-4 font-jakarta text-[14.5px] leading-[1.65] text-text-muted">
                  {group.areas.map((area) => area.label ?? area.items.join(", ")).join(" · ")}
                </p>

                <ul className="m-0 mt-5 list-none border-t border-border p-0">
                  {group.programs.map((program) => (
                    <li key={program.id} className="border-b border-border">
                      <Link
                        to="/programs"
                        hash={program.id}
                        className="group flex min-h-[72px] items-center gap-3 py-3.5"
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block font-jakarta text-[15px] font-semibold leading-snug text-text transition-colors group-hover:text-primary-contrast">
                            {program.shortTitle}
                          </span>
                          <span className="mt-0.5 block font-jakarta text-[13px] text-text-muted">
                            {program.duration}
                          </span>
                        </span>
                        <ProgramPrice program={program} size="sm" />
                        <ChevronRight
                          aria-hidden="true"
                          className="h-4 w-4 shrink-0 text-text-muted transition-transform group-hover:translate-x-1"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>

                <Link
                  to="/programs"
                  hash={group.id}
                  className="press group mt-6 inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-pill border border-[rgba(var(--primary-rgb),0.32)] px-5 text-[14.5px] font-semibold text-primary-contrast transition-colors hover:bg-primary-soft"
                >
                  View Full Details
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </article>
            </Reveal>
          );
        })}
      </div>

      <DiscoveryCallBand className="mt-8 lg:mt-10" />
    </SectionWrapper>
  );
}
