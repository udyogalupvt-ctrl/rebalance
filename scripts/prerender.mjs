/*
 * Writes each public page's real text and head tags into its own HTML file,
 * so Google, AI search and WhatsApp previews see the page, not an empty shell.
 *
 * Visitors never see this copy: `html.js #pre` is hidden and React replaces it
 * on start. If the app has not started after 8 seconds the text is shown.
 * The build stops if a page comes out empty or without exactly one <h1>.
 */
import { readFileSync, writeFileSync, rmSync } from "node:fs";
import { pathToFileURL } from "node:url";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const dist = path.join(root, "dist");
const app = await import(pathToFileURL(path.join(root, ".ssr/entry-server.js")).href);
const { SITE_URL, canonicalFor, jsonLdFor, pageSeo, seoFor, render } = app;

const template = readFileSync(path.join(dist, "index.html"), "utf8");
const esc = (s) =>
  s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function head(p) {
  const seo = seoFor(p);
  const tags = [
    `<title>${esc(seo.title)}</title>`,
    `<meta name="description" content="${esc(seo.description)}" />`,
    `<meta name="robots" content="${seo.index ? "index, follow" : "noindex, nofollow"}" />`,
  ];
  if (pageSeo[p]) {
    const url = canonicalFor(p);
    tags.push(
      `<link rel="canonical" href="${url}" />`,
      `<meta property="og:type" content="website" />`,
      `<meta property="og:site_name" content="Go Rebalance" />`,
      `<meta property="og:locale" content="en_IN" />`,
      `<meta property="og:title" content="${esc(seo.title)}" />`,
      `<meta property="og:description" content="${esc(seo.description)}" />`,
      `<meta property="og:url" content="${url}" />`,
      `<meta property="og:image" content="${SITE_URL}/og-image.jpg" />`,
      `<meta property="og:image:width" content="1200" />`,
      `<meta property="og:image:height" content="630" />`,
      `<meta property="og:image:alt" content="Go Rebalance, personalised nutrition" />`,
      `<meta name="twitter:card" content="summary_large_image" />`,
    );
  }
  for (const data of jsonLdFor(p)) {
    const json = JSON.stringify(data).replace(/</g, "\\u003c");
    tags.push(`<script type="application/ld+json">${json}</script>`);
  }
  tags.push(
    `<style>html.js #pre{display:none}</style>`,
    `<script>(function(d){d.classList.add("js");setTimeout(function(){if(document.getElementById("pre"))d.classList.remove("js")},8000)})(document.documentElement)</script>`,
  );
  return tags.join("\n    ");
}

function page(p, body) {
  const html = template
    .replace(/<title>[\s\S]*?<\/title>/, () => head(p))
    .replace('<div id="root"></div>', () => `<div id="root"><div id="pre">${body}</div></div>`);
  if (!html.includes('id="pre"')) throw new Error("index.html no longer has an empty #root");
  return html;
}

/** Scripts out; animation start states (invisible, shifted) out. */
const clean = (html) =>
  html
    .replace(/<script\b[\s\S]*?<\/script>/g, "")
    .replace(/<link\b[^>]*>/g, "")
    .replace(/ style="([^"]*)"/g, (_, css) => {
      const kept = css
        .split(";")
        .filter((r) => !/^\s*(opacity|transform|clip-path|filter|visibility)\s*:/.test(r));
      return kept.join("").trim() ? ` style="${kept.join(";")}"` : "";
    });

const problems = [];
for (const p of Object.keys(pageSeo)) {
  const body = clean(await render(p));
  const words = body
    .replace(/<svg[\s\S]*?<\/svg>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .split(/\s+/)
    .filter((w) => /\w/.test(w)).length;
  const h1 = (body.match(/<h1[\s>]/g) ?? []).length;
  console.log(`${p}: ${words} words, ${h1} h1`);
  if (words < 80 || h1 !== 1) problems.push(p);
  writeFileSync(path.join(dist, p === "/" ? "index.html" : `${p.slice(1)}.html`), page(p, body));
}
if (problems.length) {
  console.error("Prerender failed (too little text, or not exactly one h1):", problems.join(", "));
  process.exit(1);
}

writeFileSync(path.join(dist, "admin.html"), page("/admin", ""));
writeFileSync(
  path.join(dist, "404.html"),
  page("/404", `<h1>Page not found</h1><p><a href="/">Go to the home page</a></p>`),
);

const urls = Object.keys(pageSeo).filter((p) => pageSeo[p].index);
writeFileSync(
  path.join(dist, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls.map((p) => `  <url><loc>${canonicalFor(p)}</loc></url>`).join("\n") +
    `\n</urlset>\n`,
);
writeFileSync(
  path.join(dist, "robots.txt"),
  `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`,
);
rmSync(path.join(root, ".ssr"), { recursive: true, force: true });
process.exit(0);
