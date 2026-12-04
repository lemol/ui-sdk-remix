import { timeline as timelinePrimitive } from "@ui-sdk/core/timeline"
import { createMixins, createParts } from "./primitive.tsx"

/**
 * The timeline, the Remix way: `timeline.Context` owns the behavior, each part is a
 * mixin on an element you write, and changes are DOM events. The components
 * below are made from it. @stable
 */
export const timeline = createMixins(timelinePrimitive)

const parts = createParts(timeline, {
  root: "div",
  item: "div",
  marker: "div",
  connector: "div",
  time: "time",
  title: "div",
  description: "div",
})

/** Events in order, navigable with the arrow keys. @stable */
export const Timeline = parts.Root
/** One event. @stable */
export const TimelineItem = parts.Item
/** The dot or icon that marks an event. @stable */
export const TimelineMarker = parts.Marker
/** The line between events. @stable */
export const TimelineConnector = parts.Connector
/** When the event happened. @stable */
export const TimelineTime = parts.Time
/** The event's title. @stable */
export const TimelineTitle = parts.Title
/** The event's description. @stable */
export const TimelineDescription = parts.Description

export { createTimelineController } from "@ui-sdk/core/timeline"
export type * from "@ui-sdk/core/timeline"
