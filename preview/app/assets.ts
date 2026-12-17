import { dirname, relative } from "node:path"
import { fileURLToPath } from "node:url"
import { createAssetServer } from "remix/assets"
import { componentHmr } from "remix/component-hmr/assets"

/** The package's root, so the browser can load the library's own source from `src/`. */
const root = fileURLToPath(new URL("../../", import.meta.url))

// Bun links isolated installs from a shared store. Mount the real files in
// that case and the local node_modules for a flat install.
const remixModules = dirname(dirname(fileURLToPath(import.meta.resolve("remix/package.json"))))
const npm = relative(root, remixModules.includes("/.bun/") ? dirname(dirname(remixModules)) : remixModules)

/** In production the files never change, so their URLs carry a fingerprint and the code is minified. */
const production = process.env.NODE_ENV === "production"

const hmr =
  !production && process.env["REMIX_BUN_HMR"] === "1"
    ? {
        channel: async () => (await import("remix/bun-hmr/runtime")).createBrowserHmrChannel(),
        moduleImporter: "remix/multiple-import-maps-polyfill",
      }
    : undefined

/**
 * Compiles browser modules on demand: the app's `public/` folders, the
 * library from `src/`, and the npm packages they import. Demos import
 * `ui-sdk-remix/<entry>`, which the package's own exports resolve to `src/`.
 */
export const assets = createAssetServer({
  ...(hmr ? { hmr, scripts: { loaders: [componentHmr()] } } : {}),
  fingerprint: production,
  minify: production,
  basePath: "/assets",
  rootDir: root,
  mounts: { app: "preview/app", src: "src", npm },
  allowFiles: ["preview/app/routes.ts", "preview/app/**/public/**", "src/**"],
  allowPackages: ["remix", "@ui-sdk/core"],
  denyFiles: ["preview/app/**/*.test.*"],
  watch: !production && process.env.NODE_ENV !== "test",
})

export const appPath = (file: string) => `preview/app/${file}`

export function getMainScriptEntry() {
  return assets.getScriptEntry(appPath("actions/public/entry.ts"))
}

export function getHref(file: string) {
  return assets.getHref(appPath(file))
}
