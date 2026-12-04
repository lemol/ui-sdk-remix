import {
  colorPicker as colorPickerPrimitive,
  type ColorPickerChannelInputProps,
  type ColorPickerOptions,
  type ColorPickerState,
} from "@ui-sdk/core/color-picker"
import { schemaOf } from "@ui-sdk/core/renderer"
import type { Handle, RemixNode } from "remix/component"
import { FieldContext, useFieldControl, withMix } from "./internal/field-context.ts"
import { defaultValueMixin, splitOptions } from "./internal/inputs-shared.tsx"
import { createMixins, createParts, nearest, PartView, usePart, usePrimitive, type PartProps } from "./primitive.tsx"

const optionKeys = [...Object.keys(schemaOf(colorPickerPrimitive).options), "gamut"]

/**
 * The color picker, the Remix way: `colorPicker.Context` owns the behavior, each part is a
 * mixin on an element you write, and changes are DOM events. The components
 * below are made from it. @stable
 */
export const colorPicker = createMixins(colorPickerPrimitive)

const parts = createParts(colorPicker, {
  area: "div",
  "area-thumb": "div",
  "area-canvas": "canvas",
  slider: "div",
  "slider-thumb": "div",
  swatch: "div",
  "eye-dropper": "button",
  swatches: "div",
  "swatch-item": "button",
})

type DivProps<State> = Omit<PartProps<"div", State>, "defaultValue" | "onChange" | "onSelect" | "children"> & {
  children?: RemixNode | ((state: State) => RemixNode)
}
type InputProps<State> = Omit<PartProps<"input", State>, "value" | "defaultValue" | "children" | "readOnly">

export type ColorPickerProps = ColorPickerOptions & DivProps<ColorPickerState>

/**
 * Picks a color from a 2D area, channel sliders, typed text or swatches, in
 * the color space of `space`. Submits the color with its form, and joins a
 * Field.
 * @stable
 */
export function ColorPicker(handle: Handle<ColorPickerProps>) {
  const picker = usePrimitive(handle, colorPickerPrimitive, () => {
    const [options] = splitOptions(handle.props, optionKeys)
    const field = FieldContext.get(handle)
    return {
      ...options,
      disabled: options.disabled || field?.disabled,
      name: options.name ?? field?.name,
    } as never
  })
  const root = usePart(handle, picker, "root", "div")
  return () => {
    const field = useFieldControl(handle)
    const [, props] = splitOptions(handle.props, optionKeys)
    const { children, ...rest } = props
    const content = (state: ColorPickerState) => (
      <>
        {typeof children === "function" ? children(state) : children}
        <input mix={picker.part("hidden-input")} />
      </>
    )
    return root.render({}, { ...rest, children: content, mix: withMix(rest.mix, field?.mix(rest)) } as never)
  }
}

/** A 2D area that sets two channels, like saturation and lightness. @stable */
export const ColorPickerArea = parts.Area
/** The area's draggable thumb. @stable */
export const ColorPickerAreaThumb = parts.AreaThumb
/** A canvas that paints the area's gradient. @stable */
export const ColorPickerAreaCanvas = parts.AreaCanvas
/** A slider for one channel, like hue or alpha. @stable */
export const ColorPickerSlider = parts.Slider
/** A slider's draggable thumb. @stable */
export const ColorPickerSliderThumb = parts.SliderThumb

function picker(handle: Handle<any, any>, part: string) {
  const owner = nearest(handle, colorPickerPrimitive)
  if (!owner) {
    throw new Error(`<${part}> must be used inside <ColorPicker>.`)
  }
  return owner
}

/** A text input for the whole color, in `format`. @stable */
export function ColorPickerInput(handle: Handle<InputProps<ColorPickerState>>) {
  const view = new PartView(handle, "input", defaultValueMixin)
  const id = `ui-sdk-${handle.id}`
  return () => view.render(picker(handle, "ColorPickerInput"), { id }, handle.props, "input")
}

/** A number input for one channel of the color. @stable */
export function ColorPickerChannelInput(handle: Handle<InputProps<ColorPickerState> & ColorPickerChannelInputProps>) {
  const view = new PartView(handle, "channel-input", defaultValueMixin)
  const id = `ui-sdk-${handle.id}`
  return () => {
    const { channel, ...props } = handle.props
    return view.render(picker(handle, "ColorPickerChannelInput"), { id, channel }, props, "input")
  }
}

/** Shows the current color. @stable */
export const ColorPickerSwatch = parts.Swatch
/** Picks a color from the screen, where the browser can. @stable */
export const ColorPickerEyeDropper = parts.EyeDropper
/** A group of preset colors. @stable */
export const ColorPickerSwatches = parts.Swatches
/** A preset color that sets the value when pressed. @stable */
export const ColorPickerSwatchItem = parts.SwatchItem

export { createColorPickerController } from "@ui-sdk/core/color-picker"
export type * from "@ui-sdk/core/color-picker"
