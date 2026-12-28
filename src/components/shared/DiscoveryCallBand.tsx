import { Link } from "@tanstack/react-router";
import { ArrowRight, MessageCircle } from "lucide-react";
import { Reveal } from "@/components/shared/Reveal";
import { brand, discoveryCall } from "@/data/content";
import { cn } from "@/lib/utils";

/** For a visitor who cannot choose a program: the free call, or WhatsApp. */
export function DiscoveryCallBand({ className }: { className?: string }) {
  return (
    <Reveal className={className ?? ""}>
      <div className="flex flex-col gap-6 rounded-[28px] border border-[rgba(var(--accent-rgb),0.3)] bg-accent-soft p-6 sm:p-9 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-[58ch]">
          <h3 className="font-fraunces text-[clamp(1.3rem,2.2vw,1.6rem)] font-medium leading-snug text-text">
            {discoveryCall.title}
          </h3>
          <p className="mt-2 font-jakarta text-[14.5px] leading-[1.65] text-text-muted">
            {discoveryCall.body}
          </p>
          <p className="mt-3 font-jakarta text-[15px] font-semibold text-text">
            Discovery call: <span className="text-accent-contrast">Free</span>{" "}
            <s className="font-normal text-text-muted">{discoveryCall.originalPrice}</s>{" "}
            <span className="font-normal text-text-muted">(launch offer)</span>
          </p>
        </div>
        <div className="flex shrink-0 flex-col gap-3 sm:flex-row lg:flex-col">
          <Link
            to="/assessment"
            className={cn(
              "press group inline-flex h-[52px] items-center justify-center gap-2 rounded-pill bg-accent-strong px-7",
              "text-[14.5px] font-semibold text-on-accent",
            )}
          >
            {discoveryCall.cta}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
          <a
            href={brand.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="press inline-flex h-[52px] items-center justify-center gap-2 rounded-pill border border-[rgba(var(--primary-rgb),0.32)] bg-surface px-7 text-[14.5px] font-semibold text-primary-contrast"
          >
            <MessageCircle aria-hidden="true" className="h-4 w-4" />
            Enquire on WhatsApp
          </a>
        </div>
      </div>
    </Reveal>
  );
}
