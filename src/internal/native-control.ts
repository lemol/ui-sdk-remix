/**
 * The native form controls: a real `<input>`, `<textarea>` or `<select>`, or
 * a group of radios, holds the value, submits it, validates it and resets it.
 * The primitive mirrors that value into its store, reports each change, which
 * can be refused, and writes a controlled or imperative value back through
 * the element's own property. Name, `required`, `disabled` and the rest stay
 * what they are in HTML: attributes the app writes on the element.
 */
import {
  type ChangeDetails,
  type PrimitiveOptions,
  createChange,
  createController,
  definePrimitive,
} from "@ui-sdk/core"
import { expectElement, settleLater } from "./native.ts"
import { lastInput, trackLastInput } from "./native-input.ts"

/** The reason and the event to report with a change. */
export type ControlChangeOptions = { reason?: string; event?: Event | undefined }

/** Opens a native control's value to the outside. Pass it as the `controller` option. */
export type ControlController<Value> = {
  getValue: () => Value
  setValue: (value: Value, options?: ControlChangeOptions) => boolean
  focus: () => void
}

/** The options every native control takes. */
export type ControlOptions<Value, Reason extends string> = PrimitiveOptions & {
  /** The value. Pass it to control the element. */
  value?: Value
  /** The value it starts with, when uncontrolled. Without it, the element's own. */
  defaultValue?: Value
  /** Runs when the value changes. `details.reason` says why, and `details.cancel()` stops it. */
  onValueChange?: (value: Value, details: ChangeDetails<Reason>) => void
  /** A controller, to read and set the value from anywhere. */
  controller?: ControlController<Value>
}

type Spec<Value, Reason extends string> = {
  name: string
  /** The element the part goes on. */
  tag: string
  role?: string
  /** The value before the element is there to read. */
  empty: Value
  /** The event the element reports a change with. */
  event: "input" | "change" | "click"
  /** Whether the event is this control's: for a group, one from its own members. */
  mine?: (event: Event, el: HTMLElement) => boolean
  read: (el: HTMLElement) => Value
  write: (el: HTMLElement, value: Value) => void
  /** Why the element changed, from the event and from what the user last did. */
  cause: (event: Event) => { reason: Reason; event?: Event | undefined }
  /** What the server renders for the value it starts with, so it's there with no script. */
  attrs?: (value: Value, given: boolean) => Record<string, string | undefined>
}

/** A native control's primitive: one `root` part, on the element that holds the value. */
export function nativeControl<Value, Reason extends string>(spec: Spec<Value, Reason>) {
  type Options = ControlOptions<Value, Reason | "reset" | "imperative">
  // `given`: the app named a value, so the element takes it. Otherwise the element's own is adopted.
  // `initial` is what the HTML says, which a form's reset returns to, whatever the value becomes.
  type State = { value: Value; initial: Value; given: boolean }
  const same = (a: Value, b: Value) =>
    Object.is(a, b) || (Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((item, index) => item === b[index]))
  return definePrimitive({
    name: spec.name,
    options: { value: "value", defaultValue: "value", onValueChange: "callback", controller: "value" },
    state: (options: Options): State => ({
      value: options.value ?? options.defaultValue ?? spec.empty,
      initial: options.value ?? options.defaultValue ?? spec.empty,
      given: options.value !== undefined || options.defaultValue !== undefined,
    }),
    sync: (options) => (options.value === undefined ? {} : { value: options.value, given: true }),
    api(context) {
      const { id, store, element } = context
      const change = createChange(context)
      trackLastInput()
      const setValue = (value: Value, { reason = "imperative", event }: ControlChangeOptions = {}): boolean =>
        !same(store.get().value, value) && change("value", value, { reason: reason as never, event })
      return {
        id,
        getValue: () => store.get().value,
        setValue,
        focus: () => element("root")?.focus(),
      }
    },
    slots: (slot) => ({
      root: slot<{}, { value: Value }>({
        state: (state) => ({ value: state.value }),
        // The element's own focus and activation are the role's: it's an attribute here, not a pattern to run.
        attrs: (state) => ({ role: spec.role, ...spec.attrs?.(state.initial, state.given) }),
        bind(el, { store, api }) {
          expectElement(el, spec.tag, `The ${spec.name}`)
          const write = () => {
            if (!same(spec.read(el), store.get().value)) {
              spec.write(el, store.get().value)
            }
          }
          if (store.get().given) {
            write()
          } else {
            store.set({ value: spec.read(el) })
          }
          const heard = (event: Event) => {
            if (spec.mine && !spec.mine(event, el)) {
              return
            }
            const next = spec.read(el)
            if (same(next, store.get().value)) {
              return
            }
            if (!api.setValue(next, spec.cause(event))) {
              // Refused: a click is undone by the browser, anything else is written back.
              if (event.cancelable) {
                event.preventDefault()
              } else {
                write()
              }
              return
            }
            // Controlled and not followed, the element goes back a frame later.
            settleLater(write)
          }
          el.addEventListener(spec.event, heard)
          // A form's reset has put the element back by the time the event has been dispatched.
          const form = (el as HTMLInputElement).form ?? el.closest("form")
          const reset = () =>
            setTimeout(() => {
              if (!api.setValue(spec.read(el), { reason: "reset" })) {
                write()
              } else {
                // Controlled and not followed, the element goes back a frame later.
                settleLater(write)
              }
            })
          form?.addEventListener("reset", reset)
          const stop = store.subscribe(write)
          return () => {
            el.removeEventListener(spec.event, heard)
            form?.removeEventListener("reset", reset)
            stop()
          }
        },
      }),
    }),
  })
}

/** A controller for a native control. */
export const controlController = <Value>(): ControlController<Value> => createController<ControlController<Value>>()

/** A change the element reports with a plain event, like typing or picking an option. */
export const typed = (event: Event) => ({ reason: "input-change" as const, event })

/** A press on a control that toggles or picks: the click, which Space and the arrow keys dispatch too. */
export const pressed =
  <Reason extends string>(reason: Reason) =>
  (event: Event) => ({ reason, event })

/** A range's change, which doesn't say what moved it: a key or the pointer, from the last one used. */
export function slid(event: Event): { reason: "step-key" | "drag" | "accessibility-adjust"; event: Event } {
  const input = lastInput()
  return input?.type === "keydown"
    ? { reason: "step-key", event: input }
    : input?.type === "pointerdown"
      ? { reason: "drag", event: input }
      : { reason: "accessibility-adjust", event }
}
