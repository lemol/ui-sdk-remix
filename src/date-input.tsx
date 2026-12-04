import { createMixins } from "./primitive.tsx"
import { dateInput as dateInputPrimitive, type DateInputOptions } from "@ui-sdk/core/date-input"
import type { Handle, RemixNode } from "remix/component"
import {
  createSegment,
  createSegmentedRoot,
  type SegmentedRootProps,
  type SegmentProps,
} from "./internal/inputs-segmented.tsx"

/**
 * The date input, the Remix way: `dateInput.Context` owns the behavior, each part is a
 * mixin on an element you write, and changes are DOM events. The components
 * below render the same behavior. @stable
 */
export const dateInput = createMixins(dateInputPrimitive)

export type DateInputProps = DateInputOptions & SegmentedRootProps

/** One segment of a date input, for children that lay segments out themselves. @stable */
export const DateInputSegment: (handle: Handle<SegmentProps>) => () => RemixNode = createSegment(
  dateInputPrimitive,
  "DateInputSegment",
)

/**
 * A date, or date and time, typed one segment at a time, like
 * `mm/dd/yyyy` in the page's locale. Each segment steps with the arrow keys.
 * Submits an ISO date with its form. Joins a Field.
 * @stable
 */
export const DateInput: (handle: Handle<DateInputProps>) => () => RemixNode = createSegmentedRoot(
  dateInputPrimitive,
  "DateInput",
  DateInputSegment,
)

export { createDateInputController } from "@ui-sdk/core/date-input"
export type * from "@ui-sdk/core/date-input"
