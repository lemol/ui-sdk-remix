import type { StateOf } from "@ui-sdk/core"
import { slider as sliderPrimitive, type SliderOptions } from "@ui-sdk/core/slider"
import type { Handle } from "remix/component"
import { FieldContext, fieldControlIdOf, joinField, withMix, type FieldJoin } from "./internal/field-context.ts"
import { useEditableInput } from "./internal/form-controls-input.tsx"
import { withAfter } from "./internal/form-controls-shared.tsx"
import { createContext, createMixins, createParts, usePart, usePrimitive, type PartProps } from "./primitive.tsx"

/**
 * The slider: `slider.Context` owns the behavior, each part is a
 * mixin on an element you write, and changes are DOM events. The components
 * below are made from it. @stable
 */
export const slider = createMixins(sliderPrimitive)

const parts = createParts(slider, { control: "div", track: "div", indicator: "div", value: "output" })

/** The field a single-thumb slider's thumb joins. A range's root joins it instead. */
const SliderContext = createContext<{ field: FieldJoin | null }>("UiSdkSlider")

export type SliderProps = SliderOptions & PartProps<"div", StateOf<typeof sliderPrimitive, "root">>

function HiddenInput(handle: Handle) {
  const input = usePart(handle, sliderPrimitive, "input", "input")
  return () => input.render({})
}

/**
 * A slider: one thumb, or a range with one per value of an array `value`.
 * Each thumb holds a visually hidden range input, which takes the keyboard
 * and screen readers, and a hidden input submits the value with a form.
 * Inside a Field, a single thumb takes the field's id and label.
 * @stable
 */
export function Slider(handle: Handle<SliderProps>) {
  const owner = usePrimitive(handle, sliderPrimitive, () => {
    const field = FieldContext.get(handle) ?? null
    const p = handle.props
    return {
      value: p.value,
      defaultValue: p.defaultValue,
      onValueChange: p.onValueChange,
      onValueCommit: p.onValueCommit,
      min: p.min,
      max: p.max,
      step: p.step,
      largeStep: p.largeStep,
      minStepsBetweenThumbs: p.minStepsBetweenThumbs,
      orientation: p.orientation,
      disabled: p.disabled || field?.disabled,
      readOnly: p.readOnly,
      required: p.required,
      name: p.name ?? field?.name,
      form: p.form,
      format: p.format,
      locale: p.locale,
      controller: p.controller,
      debug: p.debug,
      thumbInputId: fieldControlIdOf(handle),
    } as SliderOptions
  })
  const root = usePart(handle, owner, "root", "div")
  return () => {
    const field = joinField(FieldContext.get(handle) ?? null)
    const {
      value,
      defaultValue,
      onValueChange: _onValueChange,
      onValueCommit: _onValueCommit,
      min: _min,
      max: _max,
      step: _step,
      largeStep: _largeStep,
      minStepsBetweenThumbs: _minSteps,
      orientation: _orientation,
      disabled: _disabled,
      readOnly: _readOnly,
      required: _required,
      name: _name,
      form: _form,
      format: _format,
      locale: _locale,
      controller: _controller,
      debug: _debug,
      children,
      mix,
      ...props
    } = handle.props
    const shape = value ?? defaultValue
    const range = Array.isArray(shape) && shape.length > 1
    return (
      <SliderContext.Provider value={{ field: range ? null : field }}>
        {root.render({}, {
          ...props,
          mix: withMix(mix, range ? field?.mix(props) : undefined),
          children: withAfter(children, <HiddenInput />),
        } as never)}
      </SliderContext.Provider>
    )
  }
}

/** The area that takes presses and drags. @stable */
export const SliderControl = parts.Control
/** The track the thumbs move along. @stable */
export const SliderTrack = parts.Track
/** The filled part of the track. @stable */
export const SliderIndicator = parts.Indicator

type ThumbInputProps = {
  index: number
  id: string
  "aria-label"?: string | undefined
  "aria-labelledby"?: string | undefined
  "aria-describedby"?: string | undefined
}

function ThumbInput(handle: Handle<ThumbInputProps>) {
  const input = useEditableInput(handle, sliderPrimitive, "thumb-input", "SliderThumb")
  return () => {
    const field = SliderContext.get(handle)?.field ?? null
    const { index, id, ...named } = handle.props
    return input.render({ index, id }, named, [field?.mix(named)])
  }
}

export type SliderThumbProps = { index?: number } & PartProps<"div", StateOf<typeof sliderPrimitive, "thumb">>

/**
 * A thumb, the `index`th of a range. Its `aria-label`, `aria-labelledby`
 * and `aria-describedby` go to the range input inside it.
 * @stable
 */
export function SliderThumb(handle: Handle<SliderThumbProps>) {
  const thumb = usePart(handle, sliderPrimitive, "thumb", "div")
  return () => {
    const {
      index = 0,
      "aria-label": label,
      "aria-labelledby": labelledBy,
      "aria-describedby": describedBy,
      children,
      ...props
    } = handle.props as SliderThumbProps & Record<string, any>
    const input = (
      <ThumbInput
        index={index}
        id={String(index)}
        aria-label={label}
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
      />
    )
    return thumb.render({ index, id: String(index) } as never, { ...props, children: withAfter(children, input) } as never)
  }
}

const text = (state: StateOf<typeof sliderPrimitive, "value">) => state.text

/** The value as text, formatted for the page's locale, unless you give children. @stable */
export function SliderValue(handle: Handle<Parameters<typeof parts.Value>[0]["props"]>) {
  return () => <parts.Value {...handle.props}>{handle.props.children ?? text}</parts.Value>
}

export { createSliderController } from "@ui-sdk/core/slider"
export type * from "@ui-sdk/core/slider"
