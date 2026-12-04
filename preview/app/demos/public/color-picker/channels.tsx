import { clientEntry } from "remix/component"
import { colorPicker } from "ui-sdk-remix/color-picker"

const channels = [
  { channel: "lightness", label: "Lightness" },
  { channel: "chroma", label: "Chroma" },
  { channel: "hue", label: "Hue" },
] as const

export const ColorPickerChannels = clientEntry(import.meta.url, function ColorPickerChannels() {
  return () => (
    <colorPicker.Context space="oklch" defaultValue="oklch(0.7 0.15 200)">
      <div mix={colorPicker.root()}>
        <div>
          <div mix={colorPicker.swatch()} />
          <div>
            {channels.map(({ channel }) => (
              <colorPicker.SliderContext key={channel} channel={channel}>
                <div mix={colorPicker.slider()}>
                  <div mix={colorPicker.sliderThumb()} />
                </div>
              </colorPicker.SliderContext>
            ))}
          </div>
        </div>
        <div>
          {channels.map(({ channel, label }) => (
            <div key={channel}>
              <span>{label}</span>
              <input mix={colorPicker.channelInput({ channel })} aria-label={label} />
            </div>
          ))}
        </div>
        <input mix={colorPicker.hiddenInput()} />
      </div>
    </colorPicker.Context>
  )
})
