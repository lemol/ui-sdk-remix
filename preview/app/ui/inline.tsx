import type { RemixNode } from "remix/component"

/** Renders `code spans` in a sentence from a documentation comment. */
export function inline(text: string): RemixNode {
  return text.split(/(`[^`]+`)/).map((part) => (part.startsWith("`") && part.endsWith("`") && part.length > 1 ? <code>{part.slice(1, -1)}</code> : part))
}
