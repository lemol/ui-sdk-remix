import { type PrimitiveOptions, announce, definePrimitive } from "@ui-sdk/core"
import { reflect } from "../internal/native.ts"
import { createMixins, createParts } from "../primitive.tsx"

/** The options a native field takes, as props on its `Context` or its root component. @stable */
export type FieldOptions = PrimitiveOptions & {
  /**
   * An error the server found, like "That name is taken". The control is
   * invalid with it from the HTML on, until the value changes. Write the
   * message inside the Error part too.
   */
  error?: string | null
  /** Runs when the control starts or stops being invalid, with the message. */
  onInvalidChange?: (invalid: boolean, message: string) => void
}

type State = {
  invalid: boolean
  /** The message of what's wrong: the server's, or the browser's own, in its language. */
  message: string
  /** Whether `invalid` is the server's word, which holds until the value changes. */
  server: boolean
  described: boolean | null
}

type Control = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement

const fromServer = (options: FieldOptions) => ({
  invalid: !!options.error,
  message: options.error ?? "",
  server: !!options.error,
})

const fieldPrimitive = definePrimitive({
  name: "field",
  options: { error: "string", onInvalidChange: "callback" },
  state: (options: FieldOptions): State => ({ ...fromServer(options), described: null }),
  sync: (options) => (options.error === undefined ? {} : fromServer(options)),
  api({ id, store, options, element }) {
    let later: ReturnType<typeof setTimeout> | undefined
    return {
      id,
      isInvalid: () => store.get().invalid,
      getMessage: () => store.get().message,
      focus: () => element("control")?.focus(),
      internal: {
        /**
         * Follows the browser: the control is invalid once `:user-invalid`
         * says so, which is after the user changed it or tried to submit, and
         * never while they first type. `left` says the user left or changed
         * the field, when a new error is also said aloud.
         */
        follow(el: Control, left: boolean, changed: boolean) {
          const before = store.get()
          if (before.server && !changed) {
            return
          }
          const invalid = el.matches(":user-invalid")
          const message = invalid ? el.validationMessage : ""
          if (invalid === before.invalid && message === before.message && !before.server) {
            return
          }
          store.set({ invalid, message, server: false })
          options().onInvalidChange?.(invalid, message)
          clearTimeout(later)
          if (invalid && left && message !== before.message) {
            // A moment later, through the page's one polite live region, so it doesn't talk over the next field.
            later = setTimeout(() => announce(message), 150)
          }
        },
      },
    }
  },
  slots: (slot) => ({
    root: slot<{}, { invalid: boolean }>({
      state: (state) => ({ invalid: state.invalid }),
      attrs: (state) => ({ "data-invalid": state.invalid ? "" : undefined }),
    }),
    label: slot({
      attrs: (_state, { id }) => ({ for: `${id}-control` }),
    }),
    control: slot<{}, { invalid: boolean }>({
      state: (state) => ({ invalid: state.invalid }),
      attrs: (state, { id }) => ({
        id: `${id}-control`,
        // "false", not unset: some browsers call an empty required field invalid from the start.
        "aria-invalid": String(state.invalid),
        // The error is part of the description only while there is one: hidden text is read too.
        "aria-describedby":
          [state.described === false ? "" : `${id}-description`, state.invalid ? `${id}-error` : ""]
            .filter(Boolean)
            .join(" ") || undefined,
      }),
      on: {
        blur: (_event, { el, api }) => el && api.internal.follow(el as Control, true, false),
        change: (_event, { el, api }) => el && api.internal.follow(el as Control, true, true),
        input: (_event, { el, api }) => el && api.internal.follow(el as Control, false, true),
        // A submit shows the errors of fields the user never touched. Focus moves to the first, which says it.
        invalid: (_event, { el, api }) => el && api.internal.follow(el as Control, false, true),
      },
      bind(el, { api, store }) {
        const control = el as Control
        // A reset clears `:user-invalid` once its event has been dispatched.
        const reset = () => setTimeout(() => api.internal.follow(control, false, true))
        control.form?.addEventListener("reset", reset)
        const frame = requestAnimationFrame(() => store.set({ described: store.get().described ?? false }))
        return () => {
          cancelAnimationFrame(frame)
          control.form?.removeEventListener("reset", reset)
        }
      },
    }),
    description: slot({
      attrs: (_state, { id }) => ({ id: `${id}-description` }),
      bind(_el, { store }) {
        store.set({ described: true })
        return () => store.set({ described: false })
      },
    }),
    error: slot<{}, { invalid: boolean; message: string }>({
      state: (state) => ({ invalid: state.invalid, message: state.message }),
      attrs: (_state, { id }) => ({ id: `${id}-error` }),
      bind(el, { store }) {
        // Left empty, it shows the browser's own message, in the browser's language.
        const own = el.childNodes.length === 0
        const write = () => {
          if (own && el.textContent !== store.get().message) {
            el.textContent = store.get().message
          }
        }
        write()
        const stop = store.subscribe(write)
        const unreflect = reflect(el, store, (state) => ({ "data-invalid": state.invalid ? "" : undefined }))
        return () => {
          stop()
          unreflect()
        }
      },
    }),
  }),
})

/**
 * The native field: a control with its `<label>`, its description and its
 * error, validated by the browser from `required`, `type`, `pattern` and the
 * rest. Show the error with `:user-invalid` in CSS, which works with no
 * script. `field.Context` adds what the browser leaves out: `aria-invalid`
 * and the error in the control's description at the moment `:user-invalid`
 * applies, the message as text, and an error from the server.
 * @stable
 */
export const field = createMixins(fieldPrimitive)

const parts = createParts(field, { root: "div", label: "label", control: "input", description: "p", error: "p" })

/** A control with its label, description and error. @stable */
export const Field = parts.Root
/** The control's `<label>`. @stable */
export const FieldLabel = parts.Label
/** The control: an `<input>`, or a `<select>` or `<textarea>` with the `field.control()` mixin. @stable */
export const FieldControl = parts.Control
/** Help text, which describes the control. @stable */
export const FieldDescription = parts.Description
/** The error: the browser's message when left empty, or what you write in it. @stable */
export const FieldError = parts.Error
