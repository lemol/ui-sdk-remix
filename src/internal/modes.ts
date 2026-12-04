import type { OptionsOf, Primitive } from "@ui-sdk/core"

type ValueDetails<P extends Primitive> = OptionsOf<P> extends { onValueChange?: (value: any, details: infer Details) => void }
  ? Details
  : never

/**
 * A primitive's options in mode `M`, whose value is a `Value` or `null`:
 * the generic description of a primitive whose value's shape follows its
 * `mode`, like a calendar's. A mode other than the default names itself.
 */
export type ModeOptions<P extends Primitive, M, Default, Value> = Omit<
  OptionsOf<P>,
  "mode" | "value" | "defaultValue" | "onValueChange"
> &
  (M extends Default ? { mode?: M } : { mode: M }) & {
    value?: Value | null
    defaultValue?: Value | null
    onValueChange?: (value: Value | null, details: ValueDetails<P>) => void
  }
