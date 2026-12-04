import { progress as progressPrimitive, type ProgressValueState } from "@ui-sdk/core/progress"
import type { Handle } from "remix/component"
import { createMixins, createParts } from "./primitive.tsx"

/**
 * The progress, the Remix way: `progress.Context` owns the behavior, each part is a
 * mixin on an element you write, and changes are DOM events. The components
 * below are made from it. @stable
 */
export const progress = createMixins(progressPrimitive)

const parts = createParts(progress, { root: "div", track: "div", indicator: "div", label: "span", value: "span" })

/** A task's progress, with `role="progressbar"`. Without a `value`, it's indeterminate. @stable */
export const Progress = parts.Root
/** The track the indicator fills. @stable */
export const ProgressTrack = parts.Track
/** The filled part of the track, sized through CSS variables. @stable */
export const ProgressIndicator = parts.Indicator
/** What the progress is of. @stable */
export const ProgressLabel = parts.Label

const text = (state: ProgressValueState) => state.text

/** The value as text, formatted for the page's locale, unless you give children. @stable */
export function ProgressValue(handle: Handle<Parameters<typeof parts.Value>[0]["props"]>) {
  return () => <parts.Value {...handle.props}>{handle.props.children ?? text}</parts.Value>
}

export type * from "@ui-sdk/core/progress"
