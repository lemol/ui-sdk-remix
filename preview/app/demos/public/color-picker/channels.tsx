import { clientEntry } from "remix/component"
import {
  ColorPicker,
  ColorPickerChannelInput,
  ColorPickerSlider,
  ColorPickerSliderThumb,
  ColorPickerSwatch,
} from "ui-sdk-remix/color-picker"

const channels = [
  { channel: "lightness", label: "Lightness" },
  { channel: "chroma", label: "Chroma" },
  { channel: "hue", label: "Hue" },
] as const

export const ColorPickerChannels = clientEntry(import.meta.url, function ColorPickerChannels() {
  return () => (
    <ColorPicker class="color-picker color-picker-channels" space="oklch" defaultValue="oklch(0.7 0.15 200)">
      <ColorPickerSwatch class="color-swatch color-swatch-large" />
      {channels.map(({ channel, label }) => (
        <div key={channel} class="color-channel">
          <span class="color-channel-label">{label}</span>
          <ColorPickerSlider channel={channel} class="color-slider">
            <ColorPickerSliderThumb class="color-thumb" />
          </ColorPickerSlider>
          <ColorPickerChannelInput channel={channel} class="color-channel-input" aria-label={label} />
        </div>
      ))}
    </ColorPicker>
  )
})
