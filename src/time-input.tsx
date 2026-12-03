import { timeInput, type TimeInputOptions } from "@ui-sdk/core/time-input"
import type { Handle, RemixNode } from "remix/component"
import {
  createSegment,
  createSegmentedRoot,
  type SegmentedRootProps,
  type SegmentProps,
} from "./internal/inputs-segmented.tsx"

export type TimeInputProps = TimeInputOptions & SegmentedRootProps

/** One segment of a time input, for children that lay segments out themselves. @stable */
export const TimeInputSegment: (handle: Handle<SegmentProps>) => () => RemixNode = createSegment(
  timeInput as never,
  "TimeInputSegment",
)

/**
 * A time of day typed one segment at a time, like `hh:mm AM` in the page's
 * locale. Each segment steps with the arrow keys. Submits `HH:mm` (or with
 * seconds) with its form. Joins a Field.
 * @stable
 */
export const TimeInput: (handle: Handle<TimeInputProps>) => () => RemixNode = createSegmentedRoot(
  timeInput as never,
  "TimeInput",
  TimeInputSegment,
)

export { createTimeInputController } from "@ui-sdk/core/time-input"
export type * from "@ui-sdk/core/time-input"
