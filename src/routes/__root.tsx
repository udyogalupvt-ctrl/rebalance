import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "@/components/shared/ThemeProvider";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
} from "@tanstack/react-router";
import * as React from "react";
import { useEffect, useState, type ReactNode } from "react";
import { WhatsAppButton, BackToTop } from "@/components/shared/FloatingElements";
import { MobileAssessmentBar } from "@/components/shared/MobileAssessmentBar";
import { SmoothScroll, smoothScrollTo } from "@/components/shared/SmoothScroll";
import { BookingProvider } from "@/context/BookingContext";
import { Scripts } from "@tanstack/react-router";
import { motion, useReducedMotion } from "framer-motion";
import { DUR, EASE_SETTLE } from "@/lib/motion";
import { applyCachedContact, loadSiteContact } from "@/lib/siteContact";

import { applySeo } from "@/data/seo";
import appCss from "../styles.css?url";

function NotFoundComponent() {
  return (
    <div className="flex min-h-[100svh] items-center justify-center bg-bg px-4">
      <div className="max-w-md text-center">
        <h1 className="fs-h1 text-text">404</h1>
        <h2 className="mt-4 fs-h4 text-text">Page not found</h2>
        <p className="mt-2 fs-micro text-text-muted">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary-strong px-5 py-2.5 text-sm font-medium text-on-primary transition-colors hover:opacity-90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: unknown; reset: () => void }) {
  console.error(error);
  const router = useRouter();

  return (
    <div className="flex min-h-[100svh] items-center justify-center bg-bg px-4">
      <div className="max-w-md text-center">
        <h1 className="fs-h4 text-text">This page didn't load</h1>
        <p className="mt-2 fs-micro text-text-muted">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary-strong px-5 py-2.5 text-sm font-medium text-on-primary transition-colors hover:opacity-90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-border-input bg-surface px-5 py-2.5 text-sm font-medium text-text transition-colors hover:bg-surface-alt"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Go Rebalance" },
      { name: "description", content: "Personalised nutrition. Gut health at the core." },
      { name: "author", content: "Go Rebalance" },
      { property: "og:title", content: "Go Rebalance | Personalised Nutrition" },
      {
        property: "og:description",
        content:
          "Personalised nutrition guidance designed around your body, your lifestyle and your needs.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon-32.png", type: "image/png" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400..600;1,9..144,400..600&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <>
      {/* Single grain overlay for the whole app. Previously every
          SectionWrapper rendered its own fixed, full-viewport feTurbulence
          filter (8 on the home page alone), which pinned the main thread and
          made scrolling stutter. */}
      <div className="grain-overlay" aria-hidden="true" />
      {children}
      <Scripts />
    </>
  );
}

/**
 * A short rise-and-settle on every route change.
 *
 * Keyed on the pathname so it replays per page. There is deliberately no exit
 * animation: AnimatePresence with mode="wait" would hold the old page on
 * screen for the length of its exit before the new one begins, which reads as
 * lag. Incoming-only keeps navigation instant but no longer abrupt.
 */
function PageTransition({ pathname, children }: { pathname: string; children: ReactNode }) {
  const reduce = useReducedMotion();
  if (reduce) return <>{children}</>;
  return (
    <motion.div
      key={pathname}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: DUR.md, ease: EASE_SETTLE }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Land on #anchors after navigating to them.
 *
 * The router scrolls to a hash the moment the route matches, but most pages
 * load lazily — so on /programs#rebalance-3 (the home page's program cards,
 * the footer's program links) the element did not exist yet at that moment
 * and the page simply opened at the top. This waits briefly for the target
 * to mount, then brings it into view through the same easing as the rest of
 * the site. No offset is passed: Lenis honours each target's own
 * scroll-margin-top, which is what keeps it clear of the fixed header.
 */
function HashScroll() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const hash = useRouterState({ select: (s) => s.location.hash });

  useEffect(() => {
    const id = decodeURIComponent((hash ?? "").replace(/^#/, ""));
    if (!id) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const started = performance.now();
    const attempt = () => {
      if (cancelled) return;
      const el = document.getElementById(id);
      if (el) {
        /*
         * Sections off screen skip rendering (content-visibility) and hold
         * only an estimated height, so a target measured through them is in
         * the wrong place — the footer's FAQs link landed 800px past the
         * FAQ. For the length of the jump everything renders for real, the
         * target is measured against true heights, and afterwards the
         * skipped sections keep the sizes they have just reported.
         */
        const root = document.documentElement;
        root.dataset["anchoring"] = "true";
        requestAnimationFrame(() => {
          if (!cancelled) smoothScrollTo(el);
          timer = setTimeout(() => {
            delete root.dataset["anchoring"];
          }, 1600);
        });
        return;
      }
      if (performance.now() - started < 4000) timer = setTimeout(attempt, 80);
    };
    attempt();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
      delete document.documentElement.dataset["anchoring"];
    };
  }, [pathname, hash]);

  return null;
}

// Before the first render, so a returning visitor never sees an old number.
applyCachedContact();

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const { pathname } = useRouterState({ select: (s) => s.location });

  // The consumer WhatsApp CTA and back-to-top belong on the marketing site
  // only - not over the admin console or the assessment form.
  const isAppRoute = pathname.startsWith("/admin") || pathname.startsWith("/assessment");

  useEffect(() => applySeo(pathname), [pathname]);

  // Contact details saved in the admin panel. The page is redrawn only when
  // they differ from what is already on screen.
  const [contactVersion, setContactVersion] = useState(0);
  useEffect(() => {
    void loadSiteContact().then((changed) => {
      if (changed) setContactVersion((v) => v + 1);
    });
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        {/* Inertial wheel scrolling. Off inside the admin console and the
            assessment form: both have their own scroll containers and step
            transitions, where an easing tail reads as lag rather than weight. */}
        {!isAppRoute && <SmoothScroll key="lenis" />}
        {!isAppRoute && <HashScroll />}
        <BookingProvider key={isAppRoute ? "app" : contactVersion}>
          <PageTransition pathname={pathname}>
            <Outlet />
          </PageTransition>
          {!isAppRoute && (
            <>
              <WhatsAppButton />
              <BackToTop />
              {/* The site's primary action, kept reachable on a phone. The
                  header's button is hidden below 640px, which left the most
                  important thing on the site absent from the chrome on the
                  devices most people use. */}
              <MobileAssessmentBar />
            </>
          )}
        </BookingProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
