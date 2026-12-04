import type { StateOf } from "@ui-sdk/core"
import { rating as ratingPrimitive, ratingItemValues, type RatingOptions } from "@ui-sdk/core/rating"
import type { Handle, RemixNode } from "remix/component"
import { FieldContext, joinField, withMix } from "./internal/field-context.ts"
import { createMixins, createContext, usePart, usePrimitive, type PartProps } from "./primitive.tsx"

/**
 * The rating, the Remix way: `rating.Context` owns the behavior, each part is a
 * mixin on an element you write, and changes are DOM events. The components
 * below render the same behavior. @stable
 */
export const rating = createMixins(ratingPrimitive)

const ItemContext = createContext<{ index: number; step: number } | null>("UiSdkRatingItem")

export type RatingProps = RatingOptions & PartProps<"div", StateOf<typeof ratingPrimitive, "root">>

/**
 * A star rating: `max` items, each a set of visually hidden radios, so the
 * value is chosen with a click or the arrow keys and submits with a form.
 * Its children render once per item: give a `RatingItem` with a star icon
 * inside, or leave them out for empty items. Inside a Field, it takes the
 * field's label, name and disabled state.
 * @stable
 */
export function Rating(handle: Handle<RatingProps>) {
  const control = usePrimitive(handle, ratingPrimitive, () => {
    const field = FieldContext.get(handle) ?? null
    const p = handle.props
    return {
      value: p.value,
      defaultValue: p.defaultValue,
      onValueChange: p.onValueChange,
      max: p.max ?? 5,
      step: p.step ?? 1,
      deselectable: p.deselectable,
      disabled: p.disabled || field?.disabled,
      readOnly: p.readOnly,
      required: p.required,
      name: p.name ?? field?.name,
      form: p.form,
      loop: p.loop,
      getValueLabel: p.getValueLabel,
      controller: p.controller,
      debug: p.debug,
    }
  })
  const root = usePart(handle, control, "root", "div")
  return () => {
    const field = joinField(FieldContext.get(handle) ?? null)
    const {
      value: _value,
      defaultValue: _defaultValue,
      onValueChange: _onValueChange,
      max = 5,
      step = 1,
      deselectable: _deselectable,
      disabled: _disabled,
      readOnly: _readOnly,
      required: _required,
      name: _name,
      form: _form,
      loop: _loop,
      getValueLabel: _getValueLabel,
      controller: _controller,
      debug: _debug,
      children,
      mix,
      ...props
    } = handle.props
    const stars = Array.from({ length: max }, (_, at) => (
      <ItemContext.Provider key={at} value={{ index: at + 1, step }}>
        {(children as RemixNode) ?? <RatingItem />}
      </ItemContext.Provider>
    ))
    return root.render({}, { ...props, children: stars, mix: withMix(mix, field?.mix(props)) } as never)
  }
}

function RatingRadio(handle: Handle<{ value: string }>) {
  const radio = usePart(handle, ratingPrimitive, "radio", "button")
  const input = usePart(handle, ratingPrimitive, "input", "input")
  return () => (
    <>
      {radio.render({ value: handle.props.value })}
      {input.render({ value: handle.props.value })}
    </>
  )
}

export type RatingItemProps = PartProps<"span", StateOf<typeof ratingPrimitive, "item">>

/**
 * One item of a rating, like a star, with the radios that choose it after
 * its children. Render it as `Rating`'s children to give it content.
 * @stable
 */
export function RatingItem(handle: Handle<RatingItemProps>) {
  const item = usePart(handle, ratingPrimitive, "item", "span")
  return () => {
    const position = ItemContext.get(handle)
    if (!position) {
      throw new Error("RatingItem must be used inside <Rating>.")
    }
    const { children, ...props } = handle.props
    const radios = ratingItemValues(position.index, position.step).map((score) => (
      <RatingRadio key={score} value={String(score)} />
    ))
    return item.render(
      { index: position.index },
      {
        ...props,
        children: (state: StateOf<typeof ratingPrimitive, "item">) => (
          <>
            {typeof children === "function" ? children(state) : children}
            {radios}
          </>
        ),
      } as never,
    )
  }
}

export { createRatingController, ratingItemValues } from "@ui-sdk/core/rating"
export type * from "@ui-sdk/core/rating"
