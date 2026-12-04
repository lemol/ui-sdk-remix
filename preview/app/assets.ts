import { createAssetServer } from "remix/assets"

/** The package's root, so the browser can load the library's own source from `src/`. */
const root = new URL("../../", import.meta.url).pathname

/** In production the files never change, so their URLs carry a fingerprint and the code is minified. */
const production = process.env.NODE_ENV === "production"

/**
 * Compiles browser modules on demand: the app's `public/` folders, the
 * library from `src/`, and the npm packages they import. Demos import
 * `ui-sdk-remix/<entry>`, which the package's own exports resolve to `src/`.
 */
export const assets = createAssetServer({
  fingerprint: production,
  minify: production,
  basePath: "/assets",
  rootDir: root,
  mounts: { app: "preview/app", src: "src", npm: "node_modules" },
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
