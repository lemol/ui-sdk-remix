/**
 * The native gauges, `<progress>` and `<meter>`: the element draws itself and
 * has its role. The primitive only gives it its value and derives how far it
 * is, all of it in the HTML.
 */
import { type PrimitiveOptions, definePrimitive } from "@ui-sdk/core"

/** The options a native gauge takes. */
export type GaugeOptions = PrimitiveOptions & {
  /** How far it is. `null`, for a progress, while there's no telling. */
  value?: number | null
  /** The value it starts from. A `<progress>` always starts from 0. @defaultValue 0 */
  min?: number
  /** The value it ends at. @defaultValue 100 */
  max?: number
  /** What a screen reader says for the value, when a percentage isn't it, like "3 of 12 files". */
  format?: (value: number, percent: number) => string
}

type State = { value: number | null; min: number; max: number; percent: number | null; text: string | undefined }

/** A gauge's primitive: one `root` part, on the `<progress>` or the `<meter>`. */
export function nativeGauge(name: string, tag: string, progress: boolean) {
  const state = (options: GaugeOptions): State => {
    const min = progress ? 0 : (options.min ?? 0)
    const max = options.max ?? 100
    const value = options.value ?? (progress ? null : min)
    const percent = value === null || max === min ? null : Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100))
    return {
      value,
      min,
      max,
      percent,
      text: value === null || percent === null ? undefined : options.format?.(value, percent),
    }
  }
  return definePrimitive({
    name,
    options: { value: "number", min: "number", max: "number", format: "callback" },
    state,
    sync: state,
    api: ({ id, store }) => ({ id, getPercent: () => store.get().percent }),
    slots: (slot) => ({
      root: slot<{}, State>({
        state: (current) => current,
        attrs: (current) => ({
          value: current.value === null ? undefined : String(current.value),
          min: progress ? undefined : String(current.min),
          max: String(current.max),
          "aria-valuetext": current.text,
          "data-complete": current.percent === 100 ? "" : undefined,
          "data-indeterminate": current.value === null ? "" : undefined,
        }),
        bind(el) {
          if (el.localName !== tag) {
            console.error(`ui-sdk-remix: the ${name} goes on a <${tag}>. It got a <${el.localName}>.`)
          }
        },
      }),
    }),
  })
}
