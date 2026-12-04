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
    <ColorPicker space="oklch" defaultValue="oklch(0.7 0.15 200)">
      <div>
        <ColorPickerSwatch />
        <div>
          {channels.map(({ channel }) => (
            <ColorPickerSlider key={channel} channel={channel}>
              <ColorPickerSliderThumb />
            </ColorPickerSlider>
          ))}
        </div>
      </div>
      <div>
        {channels.map(({ channel, label }) => (
          <div key={channel}>
            <span>{label}</span>
            <ColorPickerChannelInput channel={channel} aria-label={label} />
          </div>
        ))}
      </div>
    </ColorPicker>
  )
})
