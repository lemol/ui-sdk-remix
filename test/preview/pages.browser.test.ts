import { afterAll, describe, expect, test } from "bun:test"
import { catalog } from "../../preview/app/docs/catalog.ts"
import { closePreview, previewHtml, previewUrl, withPreviewPage } from "./harness.ts"

afterAll(closePreview)

/** `PREVIEW_PAGES=select,menu bun test test/preview` checks only those pages. */
const only = process.env.PREVIEW_PAGES?.split(",").filter(Boolean)
const pages = catalog.filter((entry) => !only || only.includes(entry.slug))

describe("the preview app", () => {
  test("redirects / to the components, and lists every component", async () => {
    const { status, html } = await previewHtml("/components")
    expect(status).toBe(200)
    for (const entry of catalog) expect(html).toContain(`href="/components/${entry.slug}"`)
    expect((await fetch(previewUrl("/"), { redirect: "manual" })).status).toBe(302)
  })

  test("answers an unknown component with 404", async () => {
    expect((await previewHtml("/components/nope")).status).toBe(404)
  })

  test("search finds a component and navigates to it", async () => {
    await withPreviewPage("/components", async (page, errors) => {
      await page.keyboard.press("ControlOrMeta+k")
      await page.getByPlaceholder("Search components…").fill("tabs")
      await page.keyboard.press("Enter")
      await page.waitForURL(/\/components\/tabs$/, { waitUntil: "commit" })
      await page.waitForSelector("h1:text-is('Tabs')")
      expect(errors).toEqual([])
    })
  }, 60_000)

  test("the theme switch saves the theme", async () => {
    await withPreviewPage("/components", async (page, errors) => {
      await page.getByRole("button", { name: "Dark theme" }).click()
      expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe("dark")
      await page.reload()
      expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe("dark")
      await page.waitForSelector("html[data-hydrated]")
      expect(await page.getByRole("button", { name: "Dark theme" }).getAttribute("aria-pressed")).toBe("true")
      expect(errors).toEqual([])
    })
  }, 60_000)

  test("the theme stays when a link navigates on the client", async () => {
    await withPreviewPage("/components", async (page, errors) => {
      await page.getByRole("button", { name: "Dark theme" }).click()
      await page.locator('.sidebar a[href="/components/tabs"]').click()
      await page.waitForSelector("h1:text-is('Tabs')")
      expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe("dark")
      expect(await page.getByRole("button", { name: "Dark theme" }).getAttribute("aria-pressed")).toBe("true")
      expect(errors).toEqual([])
    })
  }, 60_000)

  for (const entry of pages) {
    test(`${entry.title}: renders, hydrates without errors, and shows its code`, async () => {
      const { status, html } = await previewHtml(`/components/${entry.slug}`)
      expect(status).toBe(200)
      expect(html).toContain(`<h1>${entry.title}</h1>`)
      expect(html).toContain('id="api-reference"')
      await withPreviewPage(`/components/${entry.slug}`, async (page, errors) => {
        const examples = page.locator(".example")
        const count = await examples.count()
        for (let index = 0; index < count; index++) {
          const example = examples.nth(index)
          // Each demo rendered something, and its code tab shows its source.
          expect((await example.locator(".example-preview").innerHTML()).length).toBeGreaterThan(40)
          expect(await example.locator(".example-file:not([hidden]) code").textContent()).toContain("clientEntry")
        }
        expect(errors).toEqual([])
      })
    }, 60_000)
  }
})
