/**
 * Screenshots a page of the preview app, served in this process, and prints
 * its console errors and warnings.
 *
 *   bun scripts/preview-shot.ts /components/select out.png [--dark] [--full] [--width=900]
 *   [--click="text=Open"]   clicks something first, to show an open popup
 */
import { closePreview, withPreviewPage } from "../test/preview/harness.ts"

const args = process.argv.slice(2)
const [path = "/components", out = "preview.png"] = args.filter((arg) => !arg.startsWith("--"))
const flag = (name: string) => args.find((arg) => arg.startsWith(`--${name}`))
const value = (name: string) => flag(name)?.split("=").slice(1).join("=")

await withPreviewPage(
  path,
  async (page, errors) => {
    await page.setViewportSize({ width: Number(value("width") ?? 1280), height: 900 })
    if (flag("dark")) await page.emulateMedia({ colorScheme: "dark" })
    const click = value("click")
    if (click) {
      await page.locator(click).first().click()
      await page.waitForTimeout(400)
    }
    await page.screenshot({ path: out, fullPage: !!flag("full") })
    console.log(errors.length ? errors.join("\n") : "no console errors")
  },
)
await closePreview()
// The asset server watches files, which would keep the process alive.
process.exit(0)
