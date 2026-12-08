/**
 * Builds the preview app as a static site in `dist/preview`, for any host
 * that serves files: `bun run build:preview`.
 *
 * Every page is rendered by the app's own router, as the server would
 * render it, and written as HTML: `/components` to `components.html`, each
 * component to `components/<slug>.html`, and the page for an unknown path
 * to `404.html`. The host serves them at their URLs without `.html`, and
 * redirects `/` to `/components`, as `vercel.json` says.
 *
 * Then every `/assets/…` URL the pages name is fetched from the asset
 * server and written, and so is every URL those files name in turn: the
 * modules a script imports, the files a stylesheet loads. In production the
 * asset server minifies, and fingerprints each URL by its content; a module
 * still imports the plain URL, which the page's import map resolves to the
 * fingerprinted one, so the import maps' keys are not files and are skipped.
 */
import { mkdir, rm, writeFile } from "node:fs/promises"
import { dirname, join } from "node:path"

if (process.env.NODE_ENV !== "production") {
  console.error("Run it with NODE_ENV=production: bun run build:preview")
  process.exit(1)
}

const { router } = await import("../preview/app/router.ts")
const { catalog } = await import("../preview/app/docs/catalog.ts")

const out = new URL("../dist/preview/", import.meta.url).pathname
const origin = "http://localhost"

const pages: { path: string; file: string; status: number }[] = [
  { path: "/components", file: "components.html", status: 200 },
  ...catalog.map((entry) => ({ path: `/components/${entry.slug}`, file: `components/${entry.slug}.html`, status: 200 })),
  { path: "/native", file: "native.html", status: 200 },
  ...catalog.map((entry) => ({ path: `/native/${entry.slug}`, file: `native/${entry.slug}.html`, status: 200 })),
  { path: "/404", file: "404.html", status: 404 },
]

/** Asset URLs in a page, script or stylesheet. A URL ending in `/` is an import map's prefix, not a file. */
const assetUrls = (text: string) =>
  (text.match(/\/assets\/[^"'`\s<>()\\,;]+/g) ?? []).filter((url) => !url.endsWith("/"))

async function write(file: string, body: string | Uint8Array) {
  const path = join(out, file)
  await mkdir(dirname(path), { recursive: true })
  await writeFile(path, body)
}

await rm(out, { recursive: true, force: true })

const queue: string[] = []
const seen = new Set<string>()
/** The plain URLs import maps resolve: modules name them, but only their targets are files. */
const mapped = new Set<string>()
const enqueue = (urls: string[]) => {
  for (const url of urls) if (!seen.has(url) && !mapped.has(url)) seen.add(url), queue.push(url)
}

function importMap(html: string): Record<string, string> {
  const json = html.match(/<script[^>]*type="importmap"[^>]*>([\s\S]*?)<\/script>/)?.[1]
  return json ? JSON.parse(json).imports ?? {} : {}
}

const htmls: string[] = []
for (const page of pages) {
  const response = await router.fetch(new Request(origin + page.path))
  if (response.status !== page.status) throw new Error(`${page.path}: expected ${page.status}, got ${response.status}`)
  const html = await response.text()
  await write(page.file, html)
  for (const url of Object.keys(importMap(html))) mapped.add(url)
  htmls.push(html)
}
for (const html of htmls) enqueue(assetUrls(html))

let bytes = 0
while (queue.length) {
  const url = queue.shift()!
  const response = await router.fetch(new Request(origin + url))
  if (response.status !== 200) throw new Error(`${url}: expected 200, got ${response.status}`)
  const body = new Uint8Array(await response.arrayBuffer())
  bytes += body.byteLength
  // Written at the path a host decodes the URL to: `%40ui-sdk` is `@ui-sdk`.
  await write(decodeURIComponent(url.slice(1)), body)
  const type = response.headers.get("content-type") ?? ""
  if (type.includes("javascript") || type.includes("css")) enqueue(assetUrls(new TextDecoder().decode(body)))
}

console.log(`${pages.length} pages and ${seen.size} assets (${(bytes / 1024).toFixed(0)} KiB) in ${out}`)
