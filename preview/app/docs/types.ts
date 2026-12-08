import type { RemixNode } from "remix/component"

/** One example on a component's page: a client entry from `demos/public/`. */
export type Example = {
  title: string
  description?: RemixNode
  /** The demo, a client entry with no props. */
  component: (...args: any[]) => any
  /** Its file, relative to `demos/public/`, shown in the code tab. */
  file: string
}

/**
 * A component's page beyond its catalog entry: `docs/pages/<slug>.ts`.
 * The first example shows under the title; the others under "Examples".
 */
export type ComponentDoc = {
  examples: Example[]
  /** The parts as nested JSX, for "Composition". */
  composition?: string
  /** A stylesheet under `demos/public/` the examples use, shown beside each one. */
  styles?: string
  /** Keys and what they do, for "Keyboard". */
  keyboard?: [keys: string, action: string][]
  /**
   * Notes for the "Notes" section, on what is particular to this package:
   * paragraphs, where `code` in backticks renders as code, or nodes.
   */
  notes?: string | string[] | RemixNode
  /** The native entry's page, when the component has one. */
  native?: NativeDoc
}

/**
 * The page of a component's native entry, `ui-sdk-remix/<slug>/native`, shown
 * under `/native/<slug>`. Its first example mirrors the page's first example,
 * and looks the same.
 */
export type NativeDoc = {
  examples: Example[]
  /**
   * A stylesheet under `demos/public/` that gives the native elements the look
   * core's stylesheet gives its parts, shown beside each example.
   */
  styles?: string
  /** The parts as nested JSX. */
  composition?: string
  /** What is particular to the native entry: paragraphs, where `code` in backticks renders as code. */
  notes?: string | string[]
}

export function defineDoc(doc: ComponentDoc): ComponentDoc {
  return doc
}
