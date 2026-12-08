/**
 * Writes package.json's `exports` from the entries in src/: one subpath per
 * file, like `ui-sdk-remix/tabs`, and `src/index.ts` as the package itself. A
 * file in src/native/ is the same component on the platform's own element,
 * under its name: `ui-sdk-remix/dialog/native`. Files in src/internal/ are
 * not entries.
 *
 *   bun run exports          writes them
 *   bun run exports --check  fails if they're out of date
 */
const root = new URL("..", import.meta.url).pathname
const manifest = Bun.file(`${root}package.json`)
const pkg = await manifest.json()

const files = [...new Bun.Glob("*.{ts,tsx}").scanSync(`${root}src`)].sort()
const exports: Record<string, string> = {}
for (const file of files) {
  const name = file.replace(/\.tsx?$/, "")
  // src/index.ts is the package itself: every component.
  exports[name === "index" ? "." : `./${name}`] = `./src/${file}`
}
const native = [...new Bun.Glob("*.{ts,tsx}").scanSync(`${root}src/native`)].sort()
for (const file of native) {
  exports[`./${file.replace(/\.tsx?$/, "")}/native`] = `./src/native/${file}`
}
exports["./package.json"] = "./package.json"

const same = JSON.stringify(pkg.exports) === JSON.stringify(exports)
if (process.argv.includes("--check")) {
  if (!same) {
    console.error("package.json exports are out of date: run `bun run exports`.")
    process.exit(1)
  }
} else if (!same) {
  pkg.exports = exports
  await Bun.write(manifest, `${JSON.stringify(pkg, null, 2)}\n`)
  console.log(`Wrote ${files.length + native.length} entries to package.json exports.`)
}
