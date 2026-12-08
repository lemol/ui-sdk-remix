import { nativeGauge, type GaugeOptions } from "../internal/native-gauge.ts"
import { createMixins, createParts } from "../primitive.tsx"

/** The options a native progress takes: `value` up to `max`, or `null` while there's no telling how far it is. @stable */
export type ProgressOptions = GaugeOptions

/**
 * The native progress: a `<progress>`, which is its own track, indicator and
 * role. `progress.Context` gives it its value, and says how far it is:
 * `read(handle).state.percent`, `data-complete`, `data-indeterminate`.
 * @stable
 */
export const progress = createMixins(nativeGauge("progress", "progress", true))

/** A `<progress>`. @stable */
export const Progress = createParts(progress, { root: "progress" }).Root
