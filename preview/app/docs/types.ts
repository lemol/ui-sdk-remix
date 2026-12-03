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
   * Notes for the "Remix notes" section, such as how this port differs from
   * React's: paragraphs, where `code` in backticks renders as code, or nodes.
   */
  notes?: string | string[] | RemixNode
}

export function defineDoc(doc: ComponentDoc): ComponentDoc {
  return doc
}
