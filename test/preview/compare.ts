import type { Page } from "playwright"
import { withPreviewPage } from "./harness.ts"

/**
 * Compares an example on a component's page with the same example on its
 * native page, pixel by pixel. The two are meant to look the same.
 * `scripts/preview-diff.ts` runs it from the command line and writes the
 * screenshots.
 */
export type CompareOptions = {
  /** Which example of the page, counted from 0. @defaultValue 0 */
  example?: number
  /** A selector inside the example to click first, to show a popup. */
  click?: string
  /** A selector inside the example to rest the pointer on first. */
  hover?: string
  /** A key to press first, to show focus. */
  press?: string
  /** Milliseconds to wait after the action. @defaultValue 400 */
  wait?: number
  /** Also compares that many pixels around the example. */
  pad?: number
  /** A selector for the element to compare in place of the example's frame, like a dialog over the page. */
  clip?: string
  dark?: boolean
  /** The viewport's width. @defaultValue 1100 */
  width?: number
}

export type Comparison = {
  /** The screenshots, as PNG. `diff` marks what differs, and is missing when the sizes differ. */
  images: { core: Buffer; native: Buffer; diff?: Buffer }
  sizes: { core: [number, number]; native: [number, number] }
  /** How many pixels differ, or -1 when the sizes do. */
  different: number
  total: number
  /** The box holding every different pixel. */
  box?: { left: number; top: number; right: number; bottom: number }
  /** With `clip`, where the element is from the example's corner on each page. */
  offsets?: { core: string; native: string }
  /** Each page's console errors and warnings. */
  errors: { core: string[]; native: string[] }
}

const height = 900

async function shot(page: Page, options: CompareOptions) {
  const width = options.width ?? 1100
  await page.setViewportSize({ width, height })
  if (options.dark) await page.emulateMedia({ colorScheme: "dark" })
  const preview = page.locator(".example-preview").nth(options.example ?? 0)
  await preview.evaluate((el) => el.scrollIntoView({ block: "center" }))
  if (options.click) {
    await preview.locator(options.click).first().click()
    // The pointer out of the way: the two pages scroll differently, so it would rest on different things.
    await page.mouse.move(0, 0)
  }
  if (options.hover) await preview.locator(options.hover).first().hover()
  if (options.press) await page.keyboard.press(options.press)
  // On a whole pixel: text a fraction of a pixel lower is drawn differently, and the two pages differ above the example.
  await preview.evaluate((el) => {
    const frame = el.parentElement!
    const { top } = el.getBoundingClientRect()
    frame.style.position = "relative"
    frame.style.top = `${Math.ceil(top) - top}px`
  })
  await page.waitForTimeout(options.wait ?? 400)
  const frame = (await preview.boundingBox())!
  // With `clip`, what's compared is that element, like a dialog in the top layer, and not the example's frame.
  const box = options.clip ? (await page.locator(options.clip).first().boundingBox())! : frame
  const pad = options.pad ?? 0
  const clip = { x: Math.max(0, box.x - pad), y: Math.max(0, box.y - pad), width: box.width + pad * 2, height: box.height + pad * 2 }
  clip.width = Math.min(clip.width, width - clip.x)
  clip.height = Math.min(clip.height, height - clip.y)
  return {
    image: await page.screenshot({ clip }),
    offset: options.clip ? `${(box.x - frame.x).toFixed(2)}, ${(box.y - frame.y).toFixed(2)}` : undefined,
  }
}

export async function compareWithNative(slug: string, options: CompareOptions = {}): Promise<Comparison> {
  let core!: Awaited<ReturnType<typeof shot>>
  const errors = { core: [] as string[], native: [] as string[] }
  await withPreviewPage(`/components/${slug}`, async (page, found) => {
    core = await shot(page, options)
    errors.core = [...found]
  })
  let comparison!: Comparison
  await withPreviewPage(`/native/${slug}`, async (page, found) => {
    const native = await shot(page, options)
    errors.native = [...found]
    // Decoded and compared in the page, which already knows PNG.
    const result = await page.evaluate(
      async ({ core, native }) => {
        const load = async (data: string) => {
          const image = new Image()
          image.src = `data:image/png;base64,${data}`
          await image.decode()
          const canvas = document.createElement("canvas")
          canvas.width = image.width
          canvas.height = image.height
          const context = canvas.getContext("2d")!
          context.drawImage(image, 0, 0)
          return { canvas, context, pixels: context.getImageData(0, 0, image.width, image.height) }
        }
        const a = await load(core)
        const b = await load(native)
        const sizes = {
          core: [a.canvas.width, a.canvas.height] as [number, number],
          native: [b.canvas.width, b.canvas.height] as [number, number],
        }
        if (a.canvas.width !== b.canvas.width || a.canvas.height !== b.canvas.height) {
          return { sizes, different: -1, total: 0, box: undefined, diff: undefined }
        }
        let different = 0
        let [left, top, right, bottom] = [Infinity, Infinity, -1, -1]
        const marked = a.context.createImageData(a.canvas.width, a.canvas.height)
        for (let index = 0; index < a.pixels.data.length; index += 4) {
          const delta =
            Math.abs(a.pixels.data[index]! - b.pixels.data[index]!) +
            Math.abs(a.pixels.data[index + 1]! - b.pixels.data[index + 1]!) +
            Math.abs(a.pixels.data[index + 2]! - b.pixels.data[index + 2]!)
          // Antialiasing differs by a shade between two renders of the same thing.
          const differs = delta > 24
          if (differs) {
            const x = (index / 4) % a.canvas.width
            const y = Math.floor(index / 4 / a.canvas.width)
            different += 1
            left = Math.min(left, x)
            top = Math.min(top, y)
            right = Math.max(right, x)
            bottom = Math.max(bottom, y)
          }
          marked.data.set(
            differs ? [255, 0, 80, 255] : [a.pixels.data[index]!, a.pixels.data[index + 1]!, a.pixels.data[index + 2]!, 60],
            index,
          )
        }
        a.context.putImageData(marked, 0, 0)
        return {
          sizes,
          different,
          total: a.canvas.width * a.canvas.height,
          box: different ? { left, top, right, bottom } : undefined,
          diff: different ? a.canvas.toDataURL("image/png").split(",")[1] : undefined,
        }
      },
      { core: core.image.toString("base64"), native: native.image.toString("base64") },
    )
    comparison = {
      images: { core: core.image, native: native.image, ...(result.diff ? { diff: Buffer.from(result.diff, "base64") } : {}) },
      sizes: result.sizes,
      different: result.different,
      total: result.total,
      ...(result.box ? { box: result.box } : {}),
      ...(core.offset !== undefined && native.offset !== undefined ? { offsets: { core: core.offset, native: native.offset } } : {}),
      errors,
    }
  })
  return comparison
}
