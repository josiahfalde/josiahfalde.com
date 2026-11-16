// After `vite build`: write one static HTML file per route so GitHub Pages
// serves every page with a 200 and its own title/description/OG tags, plus a
// 404.html so unknown paths still load the app (which renders NotFound).
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const dist = new URL("../dist/", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const routes = JSON.parse(readFileSync(new URL("../src/routes.json", import.meta.url), "utf8"));
const template = readFileSync(join(dist, "index.html"), "utf8");
const ORIGIN = "https://josiahfalde.com";

const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

function render(route) {
  const url = ORIGIN + (route.path === "/" ? "/" : route.path + "/");
  return template
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(route.title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*(")/, `$1${esc(route.description)}$2`)
    .replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${url}$2`)
    .replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${url}$2`)
    .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${esc(route.title)}$2`)
    .replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${esc(route.description)}$2`);
}

for (const route of routes) {
  const html = render(route);
  if (route.path === "/") {
    writeFileSync(join(dist, "index.html"), html);
  } else {
    const dir = join(dist, route.path.slice(1));
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "index.html"), html);
  }
}
writeFileSync(join(dist, "404.html"), render(routes[0]));

// /websites moved to the business site (2026-10-26). Pages can't 301, so a
// static page sends old links and sent cold emails on to josiahfaldeweb.com.
const BUSINESS = "https://josiahfaldeweb.com/";
mkdirSync(join(dist, "websites"), { recursive: true });
writeFileSync(
  join(dist, "websites", "index.html"),
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Josiah Falde Web Design</title><link rel="canonical" href="${BUSINESS}"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0; url=${BUSINESS}"><script>location.replace("${BUSINESS}")</script></head><body><a href="${BUSINESS}">josiahfaldeweb.com</a></body></html>
`,
);

// /medicine and /engineering merged into /experience (2026-11-16); keep old links working.
for (const [old, hash] of [["medicine", "#medicine"], ["engineering", "#engineering"]]) {
  const to = `/experience/${hash}`; // relative, so previews stay on their own host
  mkdirSync(join(dist, old), { recursive: true });
  writeFileSync(
    join(dist, old, "index.html"),
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Experience | Josiah Falde</title><link rel="canonical" href="${ORIGIN}/experience/"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0; url=${to}"><script>location.replace("${to}")</script></head><body><a href="${to}">Experience</a></body></html>
`,
  );
}

// sitemap.xml + robots.txt for Search Console (added 2026-10-06), same URLs as the canonicals
const today = new Date().toISOString().slice(0, 10);
const urls = routes.map((r) => ORIGIN + (r.path === "/" ? "/" : r.path + "/"));
const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...urls.map((u) => `  <url><loc>${u}</loc><lastmod>${today}</lastmod></url>`),
  "</urlset>",
  "",
].join("\n");
writeFileSync(join(dist, "sitemap.xml"), sitemap);
writeFileSync(join(dist, "robots.txt"), ["User-agent: *", "Allow: /", "", `Sitemap: ${ORIGIN}/sitemap.xml`, ""].join("\n"));
console.log(`postbuild: wrote ${routes.length} route pages + 404.html + sitemap.xml + robots.txt`);
