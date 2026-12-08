import { readdirSync } from "node:fs"
import { routes } from "../routes.ts"

/** Which entries a page shows: the components built on core, or their native entries. */
export type Engine = "core" | "native"

const entries = new URL("../../../src/native/", import.meta.url)

// Each native entry's file, by its component's slug.
const files = new Map(
  readdirSync(entries)
    .filter((file) => /\.tsx?$/.test(file))
    .map((file) => [file.replace(/\.tsx?$/, ""), file]),
)

/** The components with a native entry: the files of `src/native/`. */
export const nativeSlugs = new Set(files.keys())

/** A component's page, or the overview without a slug, for an engine. */
export function pageHref(engine: Engine, slug?: string): string {
  const group = engine === "native" ? routes.native : routes.components
  return slug ? group.show.href({ name: slug }) : group.index.href()
}

/** What a native entry exports: its namespaces, its components, and the rest. */
export async function nativeExports(slug: string) {
  const module: Record<string, unknown> = await import(new URL(files.get(slug) ?? `${slug}.ts`, entries).pathname)
  const names = Object.keys(module).sort()
  const namespaces = names.filter((name) => typeof module[name] === "object" && module[name] !== null && "Context" in module[name])
  const components = names.filter((name) => /^[A-Z]/.test(name) && typeof module[name] === "function")
  return { namespaces, components, other: names.filter((name) => !namespaces.includes(name) && !components.includes(name)) }
}
