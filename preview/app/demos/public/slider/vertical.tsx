import { clientEntry, type Handle } from "remix/component"
import { Slider, SliderControl, SliderIndicator, SliderThumb, SliderTrack } from "ui-sdk-remix/slider"

const bands = ["60 Hz", "250 Hz", "1 kHz", "4 kHz", "12 kHz"]

export const SliderVertical = clientEntry(import.meta.url, function SliderVertical(handle: Handle) {
  const gains = [3, -2, 0, 4, 6]

  return () => (
    <div style={{ display: "flex", gap: "1.5rem" }} role="group" aria-label="Equalizer">
      {bands.map((band, index) => (
        <Slider
          key={band}
          orientation="vertical"
          style={{ width: "auto", minWidth: 0, alignItems: "center" }}
          min={-12}
          max={12}
          value={gains[index]}
          onValueChange={(value) => {
            gains[index] = value as number
            handle.update()
          }}
        >
          <output>{`${gains[index]! > 0 ? "+" : ""}${gains[index]} dB`}</output>
          <SliderControl>
            <SliderTrack>
              <SliderIndicator />
              <SliderThumb aria-label={`${band} gain`} />
            </SliderTrack>
          </SliderControl>
          <span>{band}</span>
        </Slider>
      ))}
    </div>
  )
})
