import { type Browser, chromium, type Page } from "playwright"
import { router } from "../../preview/app/router.ts"

/**
 * The preview app, served in this process on a free port, and one browser.
 * `withPreviewPage` collects console errors, warnings and uncaught
 * exceptions, and waits for `run()` to hydrate every client entry.
 *
 * `PREVIEW_URL=https://… bun test test/preview` tests a preview served
 * elsewhere instead, like the static build once it's deployed.
 */
let server: ReturnType<typeof Bun.serve> | undefined
let browser: Browser | undefined

export function previewUrl(path: string) {
  const base = process.env.PREVIEW_URL?.replace(/\/$/, "")
  if (base) return `${base}${path}`
  server ??= Bun.serve({ port: 0, idleTimeout: 120, fetch: (request) => router.fetch(request) })
  return `http://localhost:${server.port}${path}`
}

export async function previewHtml(path: string) {
  const response = await fetch(previewUrl(path))
  return { status: response.status, html: await response.text() }
}

export async function withPreviewPage(path: string, run: (page: Page, errors: string[]) => Promise<void>) {
  browser ??= await chromium.launch()
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } })
  const page = await context.newPage()
  const errors: string[] = []
  page.on("console", (message) => {
    if (message.type() === "error" || message.type() === "warning") errors.push(`${message.type()}: ${message.text()}`)
  })
  page.on("pageerror", (error) => errors.push(`pageerror: ${error.message}`))
  try {
    // The first visit compiles the page's modules, slow while other tests run.
    await page.goto(previewUrl(path), { timeout: 90_000 })
    await page.waitForSelector("html[data-hydrated]", { timeout: 90_000 })
    await run(page, errors)
  } finally {
    await context.close()
  }
}

export async function closePreview() {
  await browser?.close()
  server?.stop(true)
  browser = undefined
  server = undefined
}
