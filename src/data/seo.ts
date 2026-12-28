import { brand, briefFaqs, programGroups } from "@/data/content";

/**
 * Everything search engines and link previews read, in one place.
 *
 * Used twice: scripts/prerender.mjs writes it into each page's HTML at build
 * time, and applySeo() keeps the tab in step while a visitor moves around.
 * When the practice gets its own domain, SITE_URL is the only line to change
 * here (and the Sitemap line in robots.txt is generated from it).
 */
export const SITE_URL = "https://gorebalance.vercel.app";

type PageSeo = { title: string; description: string; name: string; index: boolean };

export const pageSeo: Record<string, PageSeo> = {
  "/": {
    name: "Home",
    title: "Go Rebalance | Gut Health & Personalised Nutrition Online",
    description:
      "Personalised nutrition for gut and metabolic health, designed around your body and lifestyle by dietitian Sai Sowjanya Penmetsa. Online consultations.",
    index: true,
  },
  "/about": {
    name: "About",
    title: "About Sai Sowjanya Penmetsa, Dietitian | Go Rebalance",
    description:
      "Meet Sai Sowjanya Penmetsa, the dietitian and gut health specialist behind Go Rebalance, and read the story of how the practice began.",
    index: true,
  },
  "/programs": {
    name: "Programs",
    title: "Gut & Metabolic Health Programs, Prices | Go Rebalance",
    description:
      "Compare Go Rebalance gut health and metabolic health nutrition programs: what each one includes and its price. Not sure? Book a free discovery call.",
    index: true,
  },
  "/gallery": {
    name: "Gallery",
    title: "Gallery | Go Rebalance Personalised Nutrition Practice",
    description:
      "The gallery of Go Rebalance, the online nutrition practice of dietitian Sai Sowjanya Penmetsa for gut and metabolic health.",
    // Set to true once the practice adds its own photos in place of stock ones.
    index: false,
  },
  "/testimonials": {
    name: "Testimonials",
    title: "Client Stories | Go Rebalance Personalised Nutrition",
    description: "Client stories from Go Rebalance, published only with each client's consent.",
    // Set to true once the first real story is published in the admin panel.
    index: false,
  },
  "/contact": {
    name: "Contact",
    title: "Contact Go Rebalance | Online Nutrition Consultations",
    description:
      "Talk to Go Rebalance about gut or metabolic health. Message us on WhatsApp or send an enquiry. Online consultations, Monday to Saturday.",
    index: true,
  },
  "/assessment": {
    name: "Book Consultation",
    title: "Book a Free Discovery Call | Go Rebalance Nutrition",
    description:
      "Book a consultation with Go Rebalance: a short guided form covering your health, lifestyle and food habits, followed by your discovery call.",
    index: true,
  },
  "/privacy": {
    name: "Privacy Policy",
    title: "Privacy Policy | Go Rebalance Personalised Nutrition",
    description:
      "What Go Rebalance collects through the assessment and contact forms, where it is stored, and how to have it removed.",
    index: true,
  },
  "/terms": {
    name: "Terms of Service",
    title: "Terms of Service | Go Rebalance Personalised Nutrition",
    description:
      "The terms that apply when you book a nutrition consultation or join a program with Go Rebalance.",
    index: true,
  },
  "/disclaimer": {
    name: "Medical Disclaimer",
    title: "Medical Disclaimer | Go Rebalance Personalised Nutrition",
    description:
      "Nutrition guidance from Go Rebalance supports medical care and does not replace diagnosis or treatment from a physician.",
    index: true,
  },
  "/track": {
    name: "Track your assessment",
    title: "Track Your Assessment | Go Rebalance Personalised Nutrition",
    description:
      "Check the status of your Go Rebalance assessment using your phone number and reference.",
    index: false,
  },
};

const adminSeo: PageSeo = {
  name: "Admin",
  title: "Go Rebalance Admin",
  description: "Go Rebalance practice admin.",
  index: false,
};

const notFoundSeo: PageSeo = {
  name: "Page not found",
  title: "Page Not Found | Go Rebalance",
  description: "This page does not exist or has moved.",
  index: false,
};

export function seoFor(pathname: string): PageSeo {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (path === "/admin" || path.startsWith("/admin/")) return adminSeo;
  return pageSeo[path] ?? notFoundSeo;
}

export const canonicalFor = (pathname: string) =>
  SITE_URL + (pathname === "/" ? "/" : pathname.replace(/\/+$/, ""));

/** Structured data. Only facts already shown on the site; no ratings. */
export function jsonLdFor(path: string): object[] {
  const seo = pageSeo[path];
  if (!seo?.index) return [];
  const org = { "@id": `${SITE_URL}/#organization` };
  const graph: object[] = [
    {
      "@type": "Organization",
      ...org,
      name: brand.name,
      url: `${SITE_URL}/`,
      logo: `${SITE_URL}/icon-512.png`,
      slogan: brand.tagline,
      telephone: brand.phone,
      founder: { "@id": `${SITE_URL}/#founder` },
    },
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#founder`,
      name: brand.practitioner,
      jobTitle: brand.credential,
      image: `${SITE_URL}/founder.jpg`,
      url: `${SITE_URL}/about`,
      worksFor: org,
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: brand.name,
      url: `${SITE_URL}/`,
      publisher: org,
      inLanguage: "en-IN",
    },
  ];
  if (path !== "/") {
    graph.push({
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: seo.name, item: canonicalFor(path) },
      ],
    });
  }
  if (path === "/") {
    graph.push({
      "@type": "FAQPage",
      mainEntity: briefFaqs.map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: { "@type": "Answer", text: f.answer },
      })),
    });
  }
  if (path === "/programs") {
    for (const p of programGroups.flatMap((g) => g.programs)) {
      const price = /^₹[\d,]+$/.test(p.price ?? "") ? p.price!.replace(/[₹,]/g, "") : null;
      graph.push({
        "@type": "Service",
        name: p.title,
        ...(p.summary ? { description: p.summary } : {}),
        provider: org,
        url: `${SITE_URL}/programs#${p.id}`,
        ...(price ? { offers: { "@type": "Offer", price, priceCurrency: "INR" } } : {}),
      });
    }
  }
  return [{ "@context": "https://schema.org", "@graph": graph }];
}

/** Keeps title, description, canonical and robots right after navigation. */
export function applySeo(pathname: string) {
  const seo = seoFor(pathname);
  document.title = seo.title;
  const set = (selector: string, attr: string, value: string) =>
    document.head.querySelector(selector)?.setAttribute(attr, value);
  set('meta[name="description"]', "content", seo.description);
  set('meta[name="robots"]', "content", seo.index ? "index, follow" : "noindex, nofollow");
  set('link[rel="canonical"]', "href", canonicalFor(pathname));
  set('meta[property="og:title"]', "content", seo.title);
  set('meta[property="og:description"]', "content", seo.description);
  set('meta[property="og:url"]', "content", canonicalFor(pathname));
}
