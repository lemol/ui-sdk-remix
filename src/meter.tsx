import { meter as meterPrimitive, type MeterValueState } from "@ui-sdk/core/meter"
import type { Handle } from "remix/component"
import { createMixins, createParts } from "./primitive.tsx"

/**
 * The meter, the Remix way: `meter.Context` owns the behavior, each part is a
 * mixin on an element you write, and changes are DOM events. The components
 * below are made from it. @stable
 */
export const meter = createMixins(meterPrimitive)

const parts = createParts(meter, { root: "div", track: "div", indicator: "div", label: "span", value: "span" })

/** A measurement within a known range, with `role="meter"`, like disk usage. @stable */
export const Meter = parts.Root
/** The track the indicator fills. @stable */
export const MeterTrack = parts.Track
/** The filled part of the track, sized through CSS variables. @stable */
export const MeterIndicator = parts.Indicator
/** What the meter measures. @stable */
export const MeterLabel = parts.Label

const text = (state: MeterValueState) => state.text

/** The value as text, formatted for the page's locale, unless you give children. @stable */
export function MeterValue(handle: Handle<Parameters<typeof parts.Value>[0]["props"]>) {
  return () => <parts.Value {...handle.props}>{handle.props.children ?? text}</parts.Value>
}

export type * from "@ui-sdk/core/meter"
