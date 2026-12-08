import { controlController, type ControlController, type ControlOptions } from "../internal/native-control.ts"
import { nativeRadios, type RadiosReason } from "../internal/native-radios.ts"
import { createMixins, createParts } from "../primitive.tsx"

/** Why a native rating's value changed. @stable */
export type RatingValueChangeReason = RadiosReason | "reset" | "imperative"
/** The options a native rating takes: `value` is the checked radio's, as a number, or `null`. @stable */
export type RatingOptions = ControlOptions<number | null, RatingValueChangeReason>
/** Reads and sets a native rating from outside it. @stable */
export type RatingController = ControlController<number | null>
/** Creates a controller for a native rating. @stable */
export const createRatingController = (): RatingController => controlController<number | null>()

/**
 * The native rating: a `<fieldset>` of `<input type="radio">`s whose values
 * are numbers, one per star, with a label each ("3 stars"). Fill the stars up
 * to the checked one with `label:has(~ label :checked)`, and the checked one
 * with `label:has(:checked)`.
 * @stable
 */
export const rating = createMixins(nativeRadios<number>("rating", true))

/** A `<fieldset>`, around the radios you write. @stable */
export const Rating = createParts(rating, { root: "fieldset" }).Root
