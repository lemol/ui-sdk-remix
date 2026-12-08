import { controlController, type ControlController, type ControlOptions } from "../internal/native-control.ts"
import { nativeRadios, type RadiosReason } from "../internal/native-radios.ts"
import { createMixins, createParts } from "../primitive.tsx"

/** Why a native segmented control's value changed. @stable */
export type SegmentedControlValueChangeReason = RadiosReason | "reset" | "imperative"
/** The options a native segmented control takes: `value` is its checked segment's. @stable */
export type SegmentedControlOptions = ControlOptions<string | null, SegmentedControlValueChangeReason>
/** Reads and sets a native segmented control from outside it. @stable */
export type SegmentedControlController = ControlController<string | null>
/** Creates a controller for a native segmented control. @stable */
export const createSegmentedControlController = (): SegmentedControlController => controlController<string | null>()

/**
 * The native segmented control: a `<fieldset>` of `<input type="radio">`s
 * that share a `name`, each inside the `<label>` that is its segment. Style a
 * segment with `label:has(:checked)`, and hide the radio itself without
 * `display: none`, so it keeps its focus and its arrow keys.
 * @stable
 */
export const segmentedControl = createMixins(nativeRadios<string>("segmented-control", false))

/** A `<fieldset>`, around the radios you write. @stable */
export const SegmentedControl = createParts(segmentedControl, { root: "fieldset" }).Root
