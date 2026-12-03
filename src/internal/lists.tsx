import type { Handle, RemixNode } from "remix/component"
import { createContext, PartView, type PrimitiveHandle } from "../primitive.tsx"

// ---------------------------------------------------------------------------
// Elements
// ---------------------------------------------------------------------------

type Element = { $rmx: true; type: unknown; key?: unknown; props: Record<string, any> }

export const isElement = (node: unknown): node is Element =>
  typeof node === "object" && node !== null && (node as { $rmx?: unknown }).$rmx === true

/** Whether `children` holds an element of `type`, at any depth of written children. */
export function hasChild(children: unknown, type: unknown): boolean {
  if (Array.isArray(children)) {
    return children.some((child) => hasChild(child, type))
  }
  return isElement(children) && (children.type === type || hasChild(children.props.children, type))
}

const notLabelKey = Symbol.for("ui-sdk.not-label")

/** Marks a component whose content isn't part of an item's label, like an icon. */
export function notLabel<T extends object>(component: T): T {
  ;(component as Record<symbol, boolean>)[notLabelKey] = true
  return component
}

type LabelLearner = {
  learnLabels(read: (keys: Set<string>) => { value: unknown; label: string }[]): void
  keyOf(value: unknown): string
}

/**
 * Teaches an instance its items' labels from the children written for them,
 * so a closed list can show the selected item's label before its items render.
 */
export function learnLabels(internal: LabelLearner, children: unknown, skip: Set<unknown>): void {
  internal.learnLabels((keys) => {
    const found: { value: unknown; label: string }[] = []
    const text = (node: unknown): string =>
      typeof node === "string" || typeof node === "number"
        ? String(node)
        : Array.isArray(node)
          ? node.map(text).join("")
          : isElement(node) &&
              !skip.has(node.type) &&
              !(node.type as Record<symbol, unknown> | undefined)?.[notLabelKey] &&
              !node.props["aria-hidden"]
            ? text(node.props.children)
            : ""
    const visit = (node: unknown): void => {
      if (Array.isArray(node)) {
        return node.forEach(visit)
      }
      if (!isElement(node)) {
        return
      }
      const { value, label, children: inner } = node.props
      if (value === undefined || typeof node.type === "string" || !keys.has(internal.keyOf(value))) {
        return visit(inner)
      }
      const shown = typeof label === "string" ? label : text(inner).replace(/\s+/g, " ").trim()
      if (shown) {
        found.push({ value, label: shown })
      }
    }
    visit(children)
    return found
  })
}

// ---------------------------------------------------------------------------
// Placed content: a root that renders its own content unless the author places one
// ---------------------------------------------------------------------------

export const Placed = createContext<(() => () => void) | null>("UiSdkPlaced")

/**
 * Counts the content parts placed inside a root, so the root renders its
 * own while there's none. Call it in setup; read `placed()` in render and
 * give `register` to `Placed`.
 */
export function usePlacedContent(handle: Handle<any, any>) {
  let count = 0
  const changed = () => {
    try {
      void handle.update()
    } catch {
      // Rendering now, which reads the count itself.
    }
  }
  const register = () => {
    count += 1
    if (count === 1) {
      changed()
    }
    return () => {
      count -= 1
      if (count === 0 && !handle.signal.aborted) {
        changed()
      }
    }
  }
  return { placed: () => count > 0, register }
}

/**
 * Tells the root around that its content is placed. Call it in setup, and
 * what it returns in render. `context` is `Placed` unless the root counts
 * something else, like a tree item its groups.
 */
export function usePlaceContent(
  handle: Handle<any, any>,
  context: { get(handle: Handle<any, any>): (() => () => void) | null | undefined } = Placed,
): () => void {
  let done = false
  return () => {
    if (done) {
      return
    }
    done = true
    const register = context.get(handle)
    if (register) {
      handle.queueTask(() => {
        if (!handle.signal.aborted) {
          handle.signal.addEventListener("abort", register(), { once: true })
        }
      })
    }
  }
}

// ---------------------------------------------------------------------------
// Items from data
// ---------------------------------------------------------------------------

export type ListEntry =
  | string
  | { type: "separator" }
  | { type: "group"; label?: string; items: ListEntry[] }
  | { value: unknown; label?: string; disabled?: boolean; keywords?: string[] }

export type ListParts = {
  Item: (handle: Handle<any>) => () => RemixNode
  Group: (handle: Handle<any>) => () => RemixNode
  GroupLabel: (handle: Handle<any>) => () => RemixNode
  Separator: (handle: Handle<any>) => () => RemixNode
}

/** Renders a list's `items` data with its parts, like `<Item>`, `<Group>` and `<Separator>`. */
export function listItems(items: readonly unknown[], parts: ListParts, keyOf: (value: unknown) => string): RemixNode {
  const { Item, Group, GroupLabel, Separator } = parts
  return items.map((entry, index) => {
    if (typeof entry === "string") {
      return (
        <Item key={entry} value={entry}>
          {entry}
        </Item>
      )
    }
    const record = entry as Record<string, any>
    if (record.type === "separator") {
      return <Separator key={`separator-${index}`} />
    }
    if (record.type === "group") {
      return (
        <Group key={`group-${record.label ?? index}`}>
          {record.label && <GroupLabel>{record.label}</GroupLabel>}
          {listItems(record.items, parts, keyOf)}
        </Group>
      )
    }
    const { value, label, disabled, keywords } = record
    return (
      <Item key={keyOf(value)} value={value} label={label} disabled={disabled} {...(keywords && { keywords })}>
        {label}
      </Item>
    )
  })
}

// ---------------------------------------------------------------------------
// Text
// ---------------------------------------------------------------------------

/** Highlights the segments of an item's text that match the query. */
export function markSegments(segments: readonly { text: string; match: boolean }[]): RemixNode {
  return segments.map(({ text, match }, index) => (match ? <mark key={index}>{text}</mark> : text))
}

/** The text an item's text part matches against: its children if they're text, or its label. */
export function textToMark(children: unknown, label: unknown): string {
  return typeof children === "string" ? children : typeof label === "string" ? label : label == null ? "" : String(label)
}

// ---------------------------------------------------------------------------
// Form inputs
// ---------------------------------------------------------------------------

/**
 * The hidden inputs a list's value submits with a form: a `form-input`
 * textarea, and a `value-input` per value of a multiple list. It renders
 * again only when the values it submits change; the textarea's own
 * attributes follow the value through its part.
 */
export function FormInputs(handle: Handle<{ owner: PrimitiveHandle<any> }>) {
  const view = new PartView(handle, "form-input")
  let watched: PrimitiveHandle<any> | undefined
  let unsubscribe: (() => void) | undefined
  // What decides the value inputs: the store's value and whether it's multiple.
  // Reading `serialized()` here, outside render, can write the store again.
  let shown: unknown[] = []
  const shownOf = (owner: PrimitiveHandle<any>) => {
    const state = owner.instance.get()
    return [state.multiple, state.value]
  }
  const keysOf = (owner: PrimitiveHandle<any>): string[] =>
    owner.instance.get().multiple ? owner.api.internal.serialized() : []
  let queued = false
  const check = () => {
    if (queued) {
      return
    }
    queued = true
    queueMicrotask(() => {
      queued = false
      const next = watched && shownOf(watched)
      if (next && !handle.signal.aborted && (next[0] !== shown[0] || next[1] !== shown[1])) {
        void handle.update()
      }
    })
  }
  handle.signal.addEventListener("abort", () => unsubscribe?.(), { once: true })
  return () => {
    const owner = handle.props.owner
    if (owner !== watched) {
      watched = owner
      handle.queueTask(() => {
        unsubscribe?.()
        unsubscribe = watched === owner ? owner.instance.subscribe(check) : undefined
        check()
      })
    }
    const keys = keysOf(owner)
    shown = shownOf(owner)
    const inputs = (props: Record<string, any>) => {
      const { value, ...input } = props
      return (
        <>
          <textarea {...input} defaultValue={value} />
          {keys.map((key) => (
            <input key={key} mix={owner.part("value-input", { id: key, value: key } as never)} />
          ))}
        </>
      )
    }
    return view.render(owner, {}, { render: inputs }, "textarea")
  }
}
