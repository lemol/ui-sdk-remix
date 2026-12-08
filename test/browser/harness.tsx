import { renderToStream } from "remix/component/server"
import { type Browser, type BrowserType, chromium, type Page, webkit } from "playwright"
import { Document } from "./island.tsx"

/**
 * One browser and one server for the browser suite. Playwright is used as a
 * library, so `bun test` stays the only runner. Bun bundles the browser code
 * with UI SDK's development build, where `__UI_SDK_STRICT__` turns its
 * warnings into errors.
 *
 * - `/` is a client-rendered app, `fixture.tsx`.
 * - `/fixtures/<name>` is a client-rendered page from `fixtures/<name>.tsx`,
 *   bundled on its first visit. Each group of components has its own.
 * - `/island` is server-rendered by `renderToStream` and hydrated by `run()`
 *   through `clientEntry`, from `island.tsx` and `client.ts`.
 * - `/static/<name>` is server-rendered from `static/<name>.tsx` and never
 *   hydrated: the page has no script, for what works from HTML alone.
 *
 * `UI_SDK_BROWSER=webkit` runs a suite in WebKit instead of Chromium, for the
 * parts that lean on the platform: `bunx playwright install webkit` first.
 */
const engines: Record<string, BrowserType> = { chromium, webkit }
const engineName = process.env.UI_SDK_BROWSER ?? "chromium"
const engine = engines[engineName] ?? chromium

/** The engine the suite runs in, for the few checks that differ by one. */
export const browserName = engine.name()

let browser: Browser | undefined
let server: ReturnType<typeof Bun.serve> | undefined

const here = (file: string) => new URL(file, import.meta.url).pathname

async function bundle(entrypoints: string[], splitting: boolean): Promise<Map<string, string>> {
  const result = await Bun.build({
    entrypoints,
    target: "browser",
    format: "esm",
    splitting,
    conditions: ["development"],
    naming: { entry: "[name].js", chunk: "[name]-[hash].js" },
    sourcemap: "inline",
  })
  if (!result.success) {
    throw new AggregateError(result.logs, "Could not bundle the browser code")
  }
  const files = new Map<string, string>()
  for (const output of result.outputs) {
    files.set(`/assets/${output.path.replace(/^\.\//, "")}`, await output.text())
  }
  return files
}

const fixturePage = (script: string) => `<!doctype html>
<html>
  <head><meta charset="utf-8"><title>ui-sdk-remix fixture</title></head>
  <body><div id="app"></div><script type="module">${script.replaceAll("</script", "<\\/script")}</script></body>
</html>`

const fixtures = new Map<string, Promise<string | undefined>>()

function namedFixture(name: string): Promise<string | undefined> {
  let page = fixtures.get(name)
  if (!page) {
    const file = here(`./fixtures/${name}.tsx`)
    page = Bun.file(file)
      .exists()
      .then(async (exists) =>
        exists ? fixturePage((await bundle([file], false)).get(`/assets/${name}.js`)!) : undefined,
      )
    fixtures.set(name, page)
  }
  return page
}

async function start(): Promise<ReturnType<typeof Bun.serve>> {
  const fixture = fixturePage((await bundle([here("./fixture.tsx")], false)).get("/assets/fixture.js")!)
  const assets = await bundle([here("./client.ts"), here("./island.tsx")], true)
  return Bun.serve({
    port: 0,
    async fetch(request) {
      const { pathname } = new URL(request.url)
      if (pathname === "/") {
        return new Response(fixture, { headers: { "content-type": "text/html" } })
      }
      const named = pathname.match(/^\/fixtures\/([a-z0-9-]+)$/)?.[1]
      if (named) {
        const page = await namedFixture(named)
        return page
          ? new Response(page, { headers: { "content-type": "text/html" } })
          : new Response("No such fixture", { status: 404 })
      }
      const fixed = pathname.match(/^\/static\/([a-z0-9-]+)$/)?.[1]
      if (fixed) {
        const file = here(`./static/${fixed}.tsx`)
        if (!(await Bun.file(file).exists())) {
          return new Response("No such page", { status: 404 })
        }
        const Page = (await import(file)).default
        const stream = renderToStream(
          <html>
            <head>
              <meta charset="utf-8" />
              <title>ui-sdk-remix static page</title>
            </head>
            <body data-ready>
              <Page />
            </body>
          </html>,
          { onError: (error) => console.error(error) },
        )
        return new Response(stream, { headers: { "content-type": "text/html" } })
      }
      if (pathname === "/island") {
        const stream = renderToStream(<Document />, {
          resolveClientEntry: (entryId) => ({
            href: "/assets/island.js",
            exportName: entryId.split("#")[1] ?? "Island",
          }),
          onError: (error) => console.error(error),
        })
        return new Response(stream, { headers: { "content-type": "text/html" } })
      }
      const asset = assets.get(pathname)
      if (asset !== undefined) {
        return new Response(asset, { headers: { "content-type": "text/javascript" } })
      }
      return new Response("Not found", { status: 404 })
    },
  })
}

export async function withPage(
  body: (page: Page, errors: string[]) => Promise<void>,
  path = "/",
): Promise<void> {
  browser ??= await engine.launch().catch((error) => {
    throw new Error(`Could not launch ${engine.name()}. Run: bunx playwright install ${engine.name()}\n${String(error)}`)
  })
  server ??= await start()
  const tab = await browser.newPage()
  const errors: string[] = []
  tab.on("pageerror", (error) => errors.push(error.message))
  tab.on("console", (message) => {
    if (message.type() === "error" || message.type() === "warning") {
      errors.push(message.text())
    }
  })
  try {
    await tab.goto(`http://localhost:${server.port}${path}`)
    await tab.waitForSelector("[data-ready]")
    await body(tab, errors)
  } finally {
    await tab.close()
  }
}

/** The HTML the server renders for `path`, before any script runs. */
export async function serverHtml(path: string): Promise<string> {
  server ??= await start()
  return await (await fetch(`http://localhost:${server.port}${path}`)).text()
}

export async function closeHarness(): Promise<void> {
  await browser?.close()
  browser = undefined
  server?.stop(true)
  server = undefined
}
