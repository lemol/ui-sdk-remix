import type { dateInput, DateInputSegmentData, DateInputSegmentState, DateInputState } from "@ui-sdk/core/date-input"
import { schemaOf } from "@ui-sdk/core/renderer"
import type { Handle, RemixNode } from "remix/component"
import { nearest, PartView, usePart, usePrimitive, type PartProps } from "../primitive.tsx"
import { FieldContext, useFieldControl, withMix } from "./field-context.ts"
import { defaultValueMixin, splitOptions } from "./inputs-shared.tsx"

type Segmented = typeof dateInput

/** The props of a date or time input's root, besides its options. */
export type SegmentedRootProps = Omit<PartProps<"div", DateInputState>, "defaultValue"> & {
  children?: RemixNode | ((state: DateInputState) => RemixNode)
}

/** The props of a date or time input's segment. */
export type SegmentProps = Omit<PartProps<"input", DateInputSegmentState>, "value" | "defaultValue" | "children"> & {
  /** The segment to render, from the input's `segments` state. */
  segment: DateInputSegmentData
  children?: RemixNode
}

/**
 * A segment of a date or time input: an `input` for a field that's edited,
 * like the month, or a `span` for the text between them.
 */
export function createSegment(primitive: Segmented, name: string) {
  function Segment(handle: Handle<SegmentProps>) {
    const view = new PartView(handle, "segment", defaultValueMixin)
    return () => {
      const owner = nearest(handle, primitive)
      if (!owner) {
        throw new Error(`<${name}> must be used inside its input.`)
      }
      const { segment, render, children, ...props } = handle.props
      const own = { segment, id: segment.key }
      const part = segment.editable
        ? { ...props, render }
        : { ...props, render, children: children ?? segment.text }
      return view.render(owner as never, own, part, segment.editable ? "input" : "span")
    }
  }
  Object.defineProperty(Segment, "name", { value: name })
  return Segment
}

/**
 * The root of a date or time input: a `group` of segments, one per field
 * unless children are given, and the hidden input its form submits. Inside
 * a Field it takes the field's name, disabled state, id and label.
 */
export function createSegmentedRoot(
  primitive: Segmented,
  name: string,
  Segment: (handle: Handle<SegmentProps>) => () => RemixNode,
) {
  const keys = Object.keys(schemaOf(primitive).options)
  function Root(handle: Handle<Record<string, any>>) {
    const owner = usePrimitive(handle, primitive, () => {
      const [options] = splitOptions(handle.props, keys)
      const field = FieldContext.get(handle)
      return {
        ...options,
        disabled: options.disabled || field?.disabled,
        name: options.name ?? field?.name,
      } as never
    })
    const root = usePart(handle, owner, "root", "div")
    return () => {
      const field = useFieldControl(handle)
      const [, props] = splitOptions(handle.props, keys)
      const { children, ...rest } = props
      const content = (state: DateInputState) => (
        <>
          {children === undefined
            ? state.segments.map((segment) => <Segment key={segment.key} segment={segment} />)
            : typeof children === "function"
              ? children(state)
              : children}
          <input mix={owner.part("hidden-input")} />
        </>
      )
      return root.render({}, { ...rest, children: content, mix: withMix(rest.mix, field?.mix(rest)) } as never)
    }
  }
  Object.defineProperty(Root, "name", { value: name })
  return Root
}
