/**
 * Compares an example on a component's page with the same example on its
 * native page, pixel by pixel, and writes both screenshots and their
 * difference. The two are meant to look the same.
 *
 *   bun scripts/preview-diff.ts switch [out-dir] [--example=0] [--dark] [--width=1100]
 *   [--click="button"]         clicks something in the example first, to show a popup
 *   [--hover="a"]              or rests the pointer on it
 *   [--press=Tab]              or presses a key, to show focus
 *   [--wait=400]               milliseconds to wait after the action
 *   [--pad=240]                also compares that many pixels around the example
 *   [--clip="dialog[open]"]    compares that element and not the example's frame, like a dialog over the page
 */
import { mkdir, writeFile } from "node:fs/promises"
import { join } from "node:path"
import { compareWithNative } from "../test/preview/compare.ts"
import { closePreview } from "../test/preview/harness.ts"

const args = process.argv.slice(2)
const [slug, out = "preview-diff"] = args.filter((arg) => !arg.startsWith("--"))
const value = (name: string) => args.find((arg) => arg.startsWith(`--${name}=`))?.split("=").slice(1).join("=")
const number = (name: string) => (value(name) === undefined ? undefined : Number(value(name)))
if (!slug) {
  console.error("Usage: bun scripts/preview-diff.ts <component> [out-dir] [--example=0] [--click=…] [--clip=…] [--dark]")
  process.exit(1)
}

const options = {
  example: number("example"),
  click: value("click"),
  hover: value("hover"),
  press: value("press"),
  wait: number("wait"),
  pad: number("pad"),
  clip: value("clip"),
  dark: args.includes("--dark"),
  width: number("width"),
}
const result = await compareWithNative(slug, Object.fromEntries(Object.entries(options).filter(([, option]) => option !== undefined)))

await mkdir(out, { recursive: true })
await writeFile(join(out, "core.png"), result.images.core)
await writeFile(join(out, "native.png"), result.images.native)
if (result.images.diff) await writeFile(join(out, "diff.png"), result.images.diff)

for (const name of ["core", "native"] as const) {
  if (result.errors[name].length) console.log(`${name} console:\n${result.errors[name].join("\n")}`)
}
if (result.offsets) {
  console.log(
    result.offsets.core === result.offsets.native
      ? `same place: ${result.offsets.core} from the example's corner`
      : `places differ: core at ${result.offsets.core} from the example's corner, native at ${result.offsets.native}`,
  )
}
if (result.different === -1) {
  console.log(`sizes differ: core ${result.sizes.core.join("x")}, native ${result.sizes.native.join("x")}`)
} else if (result.different === 0) {
  console.log(`identical: ${result.total} pixels`)
} else {
  const share = ((result.different / result.total) * 100).toFixed(2)
  const { left, top, right, bottom } = result.box!
  console.log(`${result.different} of ${result.total} pixels differ (${share}%), within x ${left}-${right}, y ${top}-${bottom}`)
}
console.log(`wrote ${join(out, "core.png")}, ${join(out, "native.png")}${result.images.diff ? ` and ${join(out, "diff.png")}` : ""}`)

await closePreview()
// The asset server watches files, which would keep the process alive.
process.exit(0)
