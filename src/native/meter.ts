import { nativeGauge, type GaugeOptions } from "../internal/native-gauge.ts"
import { createMixins, createParts } from "../primitive.tsx"

/** The options a native meter takes: `value` between `min` and `max`. Its `low`, `high` and `optimum` are the element's own. @stable */
export type MeterOptions = GaugeOptions

/**
 * The native meter: a `<meter>`, which is its own track, indicator and role,
 * and colors itself by `low`, `high` and `optimum`. `meter.Context` gives it
 * its value, and says how far it is: `read(handle).state.percent`.
 * @stable
 */
export const meter = createMixins(nativeGauge("meter", "meter", false))

/** A `<meter>`. @stable */
export const Meter = createParts(meter, { root: "meter" }).Root
