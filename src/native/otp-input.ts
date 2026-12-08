import { controlController, nativeControl, typed, type ControlController, type ControlOptions } from "../internal/native-control.ts"
import { createMixins, createParts } from "../primitive.tsx"

/** Why its value changed: someone changed it, its form was reset, or a controller or an `api` call set it. @stable */
export type OTPInputValueChangeReason = "input-change" | "reset" | "imperative"
/** The options it takes. @stable */
export type OTPInputOptions = ControlOptions<string, OTPInputValueChangeReason>
/** Reads and sets it from outside. @stable */
export type OTPInputController = ControlController<string>
/** Creates a controller for it. @stable */
export const createOTPInputController = (): OTPInputController => controlController<string>()

const field = (el: HTMLElement) => el as HTMLInputElement

/**
 * The native one-time-code input: one `<input>` with
 * `autocomplete="one-time-code"` and a numeric keyboard, so the browser
 * offers the code from a message and a paste lands whole. Write its length
 * as `maxlength`, and `pattern` to validate it. `otpInput.Context` reports
 * and controls its value, and the part is a mixin on the input you write.
 * @stable
 */
export const otpInput = createMixins(
  nativeControl<string, "input-change">({
    name: "otp-input",
    tag: "input",
    empty: "",
    event: "input",
    read: (el) => field(el).value,
    write: (el, value) => void (field(el).value = value),
    cause: typed,
    attrs: (value, given) => ({ type: "text", inputmode: "numeric", autocomplete: "one-time-code", value: given ? value : undefined }),
  }),
)

/** An `<input autocomplete="one-time-code">`. @stable */
export const OTPInput = createParts(otpInput, { root: "input" }).Root
