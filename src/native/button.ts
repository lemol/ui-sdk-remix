import { type PrimitiveOptions, definePrimitive } from "@ui-sdk/core"
import { createMixins, createParts } from "../primitive.tsx"

/** The options a native button takes, as props on its `Context` or its component. @stable */
export type ButtonOptions = PrimitiveOptions & {
  /**
   * What a press does. While the promise it returns is pending, so is the
   * button: `aria-busy`, `data-pending`, and further presses do nothing,
   * including the button's own `command` and its form's submit.
   */
  action?: (event: Event) => unknown
  /** Runs when the button starts and stops being pending. */
  onPendingChange?: (pending: boolean) => void
}

type State = { pending: boolean }

const buttonPrimitive = definePrimitive({
  name: "button",
  options: { action: "callback", onPendingChange: "callback" },
  state: (_options: ButtonOptions): State => ({ pending: false }),
  api({ id, store, options, element }) {
    const setPending = (pending: boolean) => {
      if (store.get().pending !== pending) {
        store.set({ pending })
        options().onPendingChange?.(pending)
      }
    }
    return {
      id,
      isPending: () => store.get().pending,
      focus: () => element("root")?.focus(),
      internal: {
        press(event: Event) {
          if (store.get().pending) {
            // Still running: the press does nothing, the platform's part of it included.
            event.preventDefault()
            return
          }
          const result = options().action?.(event)
          if (result instanceof Promise) {
            setPending(true)
            void result.then(
              () => setPending(false),
              () => setPending(false),
            )
          }
        },
      },
    }
  },
  slots: (slot) => ({
    root: slot<{}, State>({
      state: (state) => state,
      // Pending stays focusable, so focus isn't lost: `aria-disabled`, not `disabled`.
      attrs: (state) => ({
        type: "button",
        "aria-busy": state.pending ? "true" : undefined,
        "aria-disabled": state.pending ? "true" : undefined,
        "data-pending": state.pending ? "" : undefined,
      }),
      on: {
        click: (event, { api }) => api.internal.press(event),
      },
    }),
  }),
})

/**
 * The native button: a `<button>`, which the keyboard, forms and invoker
 * commands (`command`, `commandfor`, `popovertarget`) already know.
 * `button.Context` adds what a press does and its pending state while that
 * runs; the part is a mixin on the button you write.
 * @stable
 */
export const button = createMixins(buttonPrimitive)

/** A `<button>`, with an `action` that can be pending. @stable */
export const Button = createParts(button, { root: "button" }).Root
