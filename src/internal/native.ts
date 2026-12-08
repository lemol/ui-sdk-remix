/**
 * What the native primitives share. A native primitive leaves the behavior to
 * the browser: a `<dialog>` traps focus, a `[popover]` dismisses itself, a
 * `<details>` opens. The primitive's own work is the rest of what a UI SDK
 * primitive offers: it mirrors the element's state into its store, reports
 * each change before it happens where the platform lets it, applies a
 * controlled or imperative state through the element's own methods, and
 * fills in what a browser still lacks.
 *
 * Its `attrs` hold only what stays true with no script, like ids and
 * `commandfor`: the server HTML works before hydration, or without it. State
 * the platform keeps itself, like `data-open`, is written once the part
 * binds, by `reflect`.
 */
import type { Store } from "@ui-sdk/core"

const has = (constructor: string, property: string): boolean => {
  const prototype = (globalThis as unknown as Record<string, { prototype?: object } | undefined>)[constructor]?.prototype
  return !!prototype && property in prototype
}

/** Whether a button runs its `command` on its `commandfor` element by itself. */
export const supportsInvokers = (): boolean => has("HTMLButtonElement", "commandForElement")

/** Whether a dialog's `closedby` decides what closes it. */
export const supportsClosedBy = (): boolean => has("HTMLDialogElement", "closedBy")

/** Whether elements take `popover`. */
export const supportsPopover = (): boolean => has("HTMLElement", "popover")

/** Whether an element shows interest in its `interestfor` element by itself. */
export const supportsInterest = (): boolean => has("HTMLButtonElement", "interestForElement")

/** Whether CSS positions an element against its anchor. */
export const supportsAnchors = (): boolean =>
  typeof CSS !== "undefined" && CSS.supports("anchor-name: --a") && CSS.supports("position-area: bottom")

/**
 * Whether `button` invokes `target` by itself, so the part leaves the press
 * to the platform and hears the `command` on the target instead.
 */
export const invokes = (button: HTMLElement | undefined, target: HTMLElement | undefined): boolean =>
  supportsInvokers() &&
  button instanceof HTMLButtonElement &&
  !!target &&
  (button as HTMLButtonElement & { commandForElement?: Element | null }).commandForElement === target

/**
 * Writes the attributes of `attrs` on `el` now and on every change, and takes
 * them away with the returned cleanup. For state a server can't promise, since
 * the platform changes it with no script: `data-open`, `aria-expanded`.
 */
export function reflect<State extends object>(
  el: HTMLElement,
  store: Store<State>,
  attrs: (state: State) => Record<string, string | undefined>,
): () => void {
  let written: string[] = []
  const write = () => {
    const next = attrs(store.get())
    for (const name of written) {
      if (next[name] === undefined) {
        el.removeAttribute(name)
      }
    }
    written = []
    for (const name in next) {
      const value = next[name]
      if (value !== undefined) {
        if (el.getAttribute(name) !== value) {
          el.setAttribute(name, value)
        }
        written.push(name)
      }
    }
  }
  write()
  const stop = store.subscribe(write)
  return () => {
    stop()
    for (const name of written) {
      el.removeAttribute(name)
    }
  }
}

/** `data-open` or `data-closed`, with `aria-expanded` for the element that opens it. */
export const openState = (open: boolean, expands = false): Record<string, string | undefined> => ({
  "data-open": open ? "" : undefined,
  "data-closed": open ? undefined : "",
  "aria-expanded": expands ? String(open) : undefined,
})

/** Whether a pointer event landed outside `el`'s box, like on a dialog's backdrop. */
export function isOutside(event: Event, el: HTMLElement): boolean {
  const { clientX, clientY } = event as PointerEvent
  const rect = el.getBoundingClientRect()
  return clientX < rect.left || clientX > rect.right || clientY < rect.top || clientY > rect.bottom
}

/**
 * Runs `settled` once the element's running transitions and animations have
 * finished, or at once when it has none. Returns a function that calls it off.
 */
export function afterAnimations(el: HTMLElement, settled: () => void, subtree = false): () => void {
  let live = true
  // With `subtree`, also what's inside it and its pseudo-elements, like `::details-content`.
  const animations = el.getAnimations?.({ subtree }) ?? []
  const done = () => {
    if (live) {
      live = false
      settled()
    }
  }
  if (animations.length) {
    void Promise.allSettled(animations.map((animation) => animation.finished)).then(done)
  } else {
    queueMicrotask(done)
  }
  return () => {
    live = false
  }
}

/**
 * Asks again, a frame later, that the element shows what the store holds. A
 * change the platform made first, like a form closing its dialog, is reported
 * after the fact: when the app refuses it, or controls the state and doesn't
 * follow, this puts the element back.
 */
export function settleLater(apply: () => void): void {
  requestAnimationFrame(apply)
}

/** Warns, in development, that a part sits on the wrong element. */
export function expectElement(el: HTMLElement, tag: string, part: string): boolean {
  if (el.localName === tag) {
    return true
  }
  console.error(`ui-sdk-remix: ${part} goes on a <${tag}>, the element whose behavior it reports. It got a <${el.localName}>.`)
  return false
}

/**
 * Focuses a button as it's pressed, where the browser doesn't: Safari leaves
 * focus where it was on a click. A dialog or a popover returns focus to what
 * had it as it opened, so its trigger has to.
 */
export function focusPressed(el: HTMLElement): void {
  if (el.ownerDocument.activeElement !== el && !el.matches(":disabled")) {
    el.focus({ preventScroll: true })
  }
}

/**
 * What a disabled `<summary>` takes so it can't open its `<details>`, with or
 * without script: no pointer, no Tab stop.
 */
export const disabledSummary = (disabled: boolean): Record<string, string | undefined> => ({
  "aria-disabled": disabled ? "true" : undefined,
  tabindex: disabled ? "-1" : undefined,
  style: disabled ? "pointer-events:none" : undefined,
  "data-disabled": disabled ? "" : undefined,
})

/** Sets a `<details>` open or closed, when it isn't already. */
export function setDetails(el: HTMLElement, open: boolean): void {
  const details = el as HTMLDetailsElement
  if (details.open !== open) {
    details.open = open
  }
}
