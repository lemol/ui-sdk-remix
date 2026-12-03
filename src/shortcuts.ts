import { initialApple, isApple } from "@ui-sdk/core/renderer"
import { ariaKeyshortcuts, formatShortcut, shortcuts } from "@ui-sdk/core/shortcuts"
import type { ShortcutHandler, ShortcutKeys, ShortcutOptions } from "@ui-sdk/core/shortcuts"
import type { Handle } from "remix/component"

/**
 * Registers a keyboard shortcut for as long as the component is mounted.
 * Call it in setup: it registers once the component is in the page, never on
 * a server, and the shortcut goes when the component does. The handler may
 * read the component's latest variables, since it's called on every press.
 * @stable
 */
export function useShortcut(
  handle: Handle<any, any>,
  keys: ShortcutKeys | null | undefined,
  handler: ShortcutHandler,
  options: ShortcutOptions = {},
): void {
  if (!keys) {
    return
  }
  handle.queueTask((signal) => {
    if (signal.aborted) {
      return
    }
    const unregister = shortcuts.register(keys, (event) => handler(event), options)
    handle.signal.addEventListener("abort", unregister, { once: true })
  })
}

/**
 * The text and `aria-keyshortcuts` of a shortcut, for the platform it runs
 * on. Read it in render: a server renders it for other platforms, and the
 * component renders again in the browser if Apple's keys differ.
 * @stable
 */
export function useShortcutHint(
  handle: Handle<any, any>,
  keys: string,
): { readonly text: string; readonly ariaKeyshortcuts: string } {
  let apple = initialApple()
  handle.queueTask(() => {
    if (isApple() !== apple) {
      apple = isApple()
      handle.update()
    }
  })
  return {
    get text() {
      return formatShortcut(keys, apple)
    },
    get ariaKeyshortcuts() {
      return ariaKeyshortcuts(keys, apple)
    },
  }
}

export { ariaKeyshortcuts, formatShortcut, registerShortcut, shortcuts } from "@ui-sdk/core/shortcuts"
export type * from "@ui-sdk/core/shortcuts"
