import { afterAll, describe, expect, test } from "bun:test"
import { readFile } from "node:fs/promises"
import { catalog } from "../../preview/app/docs/catalog.ts"
import { nativeSlugs } from "../../preview/app/docs/native.ts"
import type { ComponentDoc } from "../../preview/app/docs/types.ts"
import { compareWithNative } from "./compare.ts"
import { closePreview, previewHtml, withPreviewPage } from "./harness.ts"

afterAll(closePreview)

/** `PREVIEW_PAGES=select,menu bun test test/preview` checks only those pages. */
const only = process.env.PREVIEW_PAGES?.split(",").filter(Boolean)
const pages = catalog.filter((entry) => nativeSlugs.has(entry.slug) && (!only || only.includes(entry.slug)))

/**
 * The native pages whose first example doesn't draw the same pixels as the
 * component's, and why. Every other one has to.
 */
const different: Record<string, string> = {
  "color-picker": "the area and the sliders are in the browser's own picker",
  "date-input": "the browser orders the date for the machine's locale, and core for the `locale` it's given",
  "time-input": "the browser picks the 12 or 24 hour clock for the machine's locale",
  "number-input": "its hint doesn't promise a drag on the label, which the native input doesn't have",
}

const demos = new URL("../../preview/app/demos/public/", import.meta.url)
const docs = new URL("../../preview/app/docs/pages/", import.meta.url)

describe("the native pages", () => {
  test("lists every component, and marks those with a native entry", async () => {
    const { status, html } = await previewHtml("/native")
    expect(status).toBe(200)
    for (const entry of catalog) expect(html).toContain(`href="/native/${entry.slug}"`)
    expect(html.match(/class="engine-badge"/g)?.length).toBe(nativeSlugs.size)
  })

  test("every native entry has a page with an example", async () => {
    for (const slug of nativeSlugs) {
      const { status, html } = await previewHtml(`/native/${slug}`)
      expect(status).toBe(200)
      expect(html).toContain(`ui-sdk-remix/${slug}/native`)
      expect(html).toContain('class="example-preview"')
    }
  }, 120_000)

  test("a component with no native entry shows the one built on core, and says so", async () => {
    const { status, html } = await previewHtml("/native/tabs")
    expect(status).toBe(200)
    expect(html).toContain("has no native entry")
    expect(html).toContain('id="api-reference"')
    // Its links stay among the native pages.
    expect(html).toContain('rel="next" href="/native/')
  })

  test("the Native switch moves between a component's page and its native one", async () => {
    await withPreviewPage("/components/switch", async (page, errors) => {
      const toggle = page.getByRole("switch", { name: "Native components" })
      expect(await toggle.getAttribute("aria-checked")).toBe("false")
      await toggle.click()
      await page.waitForURL(/\/native\/switch$/, { waitUntil: "commit" })
      await page.waitForSelector(".engine-badge")
      expect(await page.getByRole("switch", { name: "Native components" }).getAttribute("aria-checked")).toBe("true")
      // The sidebar's links stay native too.
      expect(await page.locator('.sidebar a[href="/native/dialog"]').count()).toBe(1)
      await page.getByRole("switch", { name: "Native components" }).click()
      await page.waitForURL(/\/components\/switch$/, { waitUntil: "commit" })
      await page.waitForSelector("#api-reference")
      expect(await page.getByRole("switch", { name: "Native components" }).getAttribute("aria-checked")).toBe("false")
      expect(errors).toEqual([])
    })
  }, 60_000)

  for (const entry of pages) {
    test(`${entry.title}: its native demos use native entries only`, async () => {
      const doc: ComponentDoc = (await import(new URL(`${entry.slug}.ts`, docs).pathname)).default
      const files = doc.native?.examples.map((example) => example.file) ?? []
      expect(files.length).toBeGreaterThan(0)
      for (const file of files) {
        const source = await readFile(new URL(file, demos), "utf8")
        const imported = [...source.matchAll(/from "([^"]+)"/g)].map((match) => match[1]!)
        expect(imported.length).toBeGreaterThan(1)
        for (const from of imported) expect(from).toMatch(/^remix\/component$|^ui-sdk-remix\/[a-z-]+\/native$/)
      }
    })

    const why = different[entry.slug]
    test(`${entry.title}: hydrates without errors${why ? "" : ", and looks like the component built on core"}`, async () => {
      const result = await compareWithNative(entry.slug)
      expect(result.errors.native).toEqual([])
      expect(result.errors.core).toEqual([])
      // Each differs for the reason above: what's left to check is that it drew something.
      if (why) expect(result.images.native.byteLength).toBeGreaterThan(1000)
      else expect({ sizes: result.sizes, different: result.different }).toEqual({ sizes: { core: result.sizes.core, native: result.sizes.core }, different: 0 })
    }, 120_000)
  }
})
