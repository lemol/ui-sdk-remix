import { waterfall as waterfallPrimitive, type WaterfallAxisState, type WaterfallDataItem, type WaterfallOptions, type WaterfallTimeState } from "@ui-sdk/core/waterfall"
import { schemaOf } from "@ui-sdk/core/renderer"
import type { Handle, RemixNode } from "remix/component"
import { createMixins, createParts, usePart, usePrimitive, type PartProps } from "./primitive.tsx"

/**
 * The waterfall, the Remix way: `waterfall.Context` owns the behavior, each part is a
 * mixin on an element you write, and changes are DOM events. The components
 * below are made from it. @stable
 */
export const waterfall = createMixins(waterfallPrimitive)

const parts = createParts(waterfall, {
  "header-row": "div",
  "column-header": "div",
  axis: "div",
  tick: "span",
  mark: "span",
  row: "div",
  "row-header": "div",
  indicator: "span",
  cell: "div",
  bar: "div",
})

const optionKeys = Object.keys(schemaOf(waterfallPrimitive).options)

/** Props of `Waterfall`. */
export type WaterfallProps = WaterfallOptions & PartProps<"div">

/**
 * A timeline of spans, like a trace or network requests, as a tree grid:
 * a row per item with its bar placed on a shared time axis. Without children
 * it renders a row per item of `items`.
 * @stable
 */
export function Waterfall(handle: Handle<WaterfallProps>) {
  const waterfall = usePrimitive(handle, waterfallPrimitive, () => {
    const options: Record<string, unknown> = {}
    for (const key of optionKeys) {
      options[key] = (handle.props as Record<string, unknown>)[key]
    }
    return options as WaterfallOptions
  })
  const root = usePart(handle, waterfall, "root", "div")
  return () => {
    const props: Record<string, unknown> = {}
    for (const key in handle.props) {
      if (!optionKeys.includes(key)) {
        props[key] = (handle.props as Record<string, unknown>)[key]
      }
    }
    let content = handle.props.children as RemixNode
    if (content === undefined) {
      // The rows follow `items`, an option, so the parent's render brings new ones.
      const items: WaterfallDataItem[] = waterfall.api.internal.all()
      content = items.map((item) => (
        <WaterfallRow key={item.value} value={item.value}>
          <WaterfallRowHeader>
            {item.children && <WaterfallIndicator />}
            {item.label}
          </WaterfallRowHeader>
          <WaterfallBar />
        </WaterfallRow>
      ))
    }
    return root.render({}, { ...props, children: content } as never)
  }
}

/** The row of column headers. @stable */
export const WaterfallHeaderRow = parts.HeaderRow
/** A column's header. @stable */
export const WaterfallColumnHeader = parts.ColumnHeader

const ticks = (state: WaterfallAxisState) => state.ticks.map((tick) => <WaterfallTick key={tick.time} time={tick.time} />)

/** The time axis, with a tick per step unless given children. @stable */
export function WaterfallAxis(handle: Handle<Parameters<typeof parts.Axis>[0]["props"]>) {
  return () => <parts.Axis {...handle.props}>{handle.props.children ?? ticks}</parts.Axis>
}

const label = (state: WaterfallTimeState) => state.label

/** A tick on the axis at its `time`, labelled unless given children. @stable */
export function WaterfallTick(handle: Handle<Parameters<typeof parts.Tick>[0]["props"]>) {
  return () => <parts.Tick {...handle.props}>{handle.props.children ?? label}</parts.Tick>
}

/** A marker at a time, like "page loaded". @stable */
export const WaterfallMark = parts.Mark
/** A row for its `value`'s item. @stable */
export const WaterfallRow = parts.Row
/** The row's label cell. @stable */
export const WaterfallRowHeader = parts.RowHeader
/** Shows whether the row's children are expanded. @stable */
export const WaterfallIndicator = parts.Indicator
/** A cell of the row. @stable */
export const WaterfallCell = parts.Cell
/** The row's span, placed and sized on the axis. @stable */
export const WaterfallBar = parts.Bar

export { createWaterfallController, visibleWaterfallRows } from "@ui-sdk/core/waterfall"
export type * from "@ui-sdk/core/waterfall"
