import { clientEntry, type Handle } from "remix/component"
import {
  ColorPicker,
  ColorPickerArea,
  ColorPickerAreaThumb,
  ColorPickerInput,
  ColorPickerSlider,
  ColorPickerSliderThumb,
  ColorPickerSwatch,
  ColorPickerSwatches,
  ColorPickerSwatchItem,
} from "ui-sdk-remix/color-picker"

const presets = ["#ef4444", "#f97316", "#eab308", "#22c55e", "#06b6d4", "#3b82f6", "#8b5cf6", "#ec4899"]

export const ColorPickerDemo = clientEntry(import.meta.url, function ColorPickerDemo(handle: Handle) {
  let color = "#3b82f6"

  return () => (
    <ColorPicker
      class="color-picker"
      name="accent"
      value={color}
      onValueChange={(value) => {
        color = value
        handle.update()
      }}
    >
      <ColorPickerArea class="color-area">
        <ColorPickerAreaThumb class="color-thumb" />
      </ColorPickerArea>
      <div class="color-controls">
        <ColorPickerSwatch class="color-swatch" />
        <div class="color-sliders">
          <ColorPickerSlider channel="hue" class="color-slider">
            <ColorPickerSliderThumb class="color-thumb" />
          </ColorPickerSlider>
          <ColorPickerSlider channel="alpha" class="color-slider color-slider-alpha">
            <ColorPickerSliderThumb class="color-thumb" />
          </ColorPickerSlider>
        </div>
      </div>
      <ColorPickerInput class="color-input" aria-label="Color" />
      <ColorPickerSwatches class="color-swatches" aria-label="Presets">
        {presets.map((preset) => (
          <ColorPickerSwatchItem key={preset} value={preset} class="color-swatch-item" aria-label={preset} />
        ))}
      </ColorPickerSwatches>
    </ColorPicker>
  )
})
