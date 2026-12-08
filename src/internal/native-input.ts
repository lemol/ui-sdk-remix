/**
 * What the user last did. The platform dismisses a dialog or a popover without
 * saying why, and runs a button's `command` without the click behind it, so
 * the reason and the cause a native primitive reports come from here.
 */
let last: KeyboardEvent | PointerEvent | undefined
let press: PointerEvent | undefined
let click: MouseEvent | undefined
let tracking = false

/** Starts tracking, once per page. Reads no `document` on a server. */
export function trackLastInput(): void {
  if (tracking || typeof document === "undefined") {
    return
  }
  tracking = true
  document.addEventListener(
    "keydown",
    (event) => {
      last = event
      press = undefined
    },
    true,
  )
  document.addEventListener("pointerdown", (event) => (last = press = event), true)
  // A press lasts through its `pointerup` and what the platform does for it,
  // which comes before its click. Released with no click, it ends a moment later.
  const released = () => {
    const ended = press
    setTimeout(() => {
      if (press === ended) {
        press = undefined
      }
    })
  }
  document.addEventListener("pointerup", released, true)
  document.addEventListener("pointercancel", released, true)
  document.addEventListener(
    "click",
    (event) => {
      press = undefined
      click = event
      // A command runs while its click is dispatched: later, the click is no one's cause.
      setTimeout(() => {
        if (click === event) {
          click = undefined
        }
      })
    },
    true,
  )
}

/** The last key or pointer press, or undefined before any. */
export const lastInput = (): KeyboardEvent | PointerEvent | undefined => last

/**
 * Why the platform asked a dialog or a popover to close, which it doesn't
 * say: a press outside after a pointer, Escape otherwise, with the press.
 */
export function dismissal(): { reason: "outside-press"; event: PointerEvent } | { reason: "escape-key"; event: KeyboardEvent | undefined } {
  return last?.type === "pointerdown"
    ? { reason: "outside-press", event: last as PointerEvent }
    : { reason: "escape-key", event: last as KeyboardEvent | undefined }
}

/**
 * Whether a pointer is pressing `el` now, through its release. The platform
 * dismisses a popover for a press on a button it doesn't know as the
 * popover's own, before that button's click arrives.
 */
export const pressing = (el: Element | null | undefined): boolean =>
  !!press && !!el && press.target instanceof Node && el.contains(press.target)

/**
 * The click being dispatched on `source` now: the event behind the `command`
 * or `toggle` it caused. Undefined when a script invoked it.
 */
export const clickOn = (source: Element | null | undefined): MouseEvent | undefined =>
  click && source && click.target instanceof Node && source.contains(click.target) ? click : undefined
