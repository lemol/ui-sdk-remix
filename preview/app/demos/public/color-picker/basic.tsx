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
      name="accent"
      value={color}
      onValueChange={(value) => {
        color = value
        handle.update()
      }}
    >
      <ColorPickerArea>
        <ColorPickerAreaThumb />
      </ColorPickerArea>
      <div>
        <ColorPickerSwatch />
        <div>
          <ColorPickerSlider channel="hue">
            <ColorPickerSliderThumb />
          </ColorPickerSlider>
          <ColorPickerSlider channel="alpha">
            <ColorPickerSliderThumb />
          </ColorPickerSlider>
        </div>
      </div>
      <ColorPickerInput aria-label="Color" />
      <ColorPickerSwatches aria-label="Presets">
        {presets.map((preset) => (
          <ColorPickerSwatchItem key={preset} value={preset} aria-label={preset} />
        ))}
      </ColorPickerSwatches>
    </ColorPicker>
  )
})
