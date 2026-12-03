import { clientEntry, type Handle } from "remix/component"
import { Slider, SliderControl, SliderIndicator, SliderThumb, SliderTrack } from "ui-sdk-remix/slider"

const bands = ["60 Hz", "250 Hz", "1 kHz", "4 kHz", "12 kHz"]

export const SliderVertical = clientEntry(import.meta.url, function SliderVertical(handle: Handle) {
  const gains = [3, -2, 0, 4, 6]

  return () => (
    <div class="equalizer" role="group" aria-label="Equalizer">
      {bands.map((band, index) => (
        <Slider
          key={band}
          class="slider slider-vertical"
          orientation="vertical"
          min={-12}
          max={12}
          value={gains[index]}
          onValueChange={(value) => {
            gains[index] = value as number
            handle.update()
          }}
        >
          <output class="slider-value">{`${gains[index]! > 0 ? "+" : ""}${gains[index]} dB`}</output>
          <SliderControl class="slider-control">
            <SliderTrack class="slider-track">
              <SliderIndicator class="slider-indicator" />
            </SliderTrack>
            <SliderThumb class="slider-thumb" aria-label={`${band} gain`} />
          </SliderControl>
          <span class="slider-label">{band}</span>
        </Slider>
      ))}
    </div>
  )
})
