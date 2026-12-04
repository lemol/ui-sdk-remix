import { clientEntry, type Handle } from "remix/component"
import { slider } from "ui-sdk-remix/slider"

const bands = ["60 Hz", "250 Hz", "1 kHz", "4 kHz", "12 kHz"]

export const SliderVertical = clientEntry(import.meta.url, function SliderVertical(handle: Handle) {
  const gains = [3, -2, 0, 4, 6]

  return () => (
    <div style={{ display: "flex", gap: "1.5rem" }} role="group" aria-label="Equalizer">
      {bands.map((band, index) => (
        <slider.Context key={band} orientation="vertical" min={-12} max={12} value={gains[index]}>
          <div
            style={{ width: "auto", minWidth: 0, alignItems: "center" }}
            mix={[
              slider.root(),
              slider.of<number>().onValueChange((event) => {
                gains[index] = event.value
                handle.update()
              }),
            ]}
          >
            <output>{`${gains[index]! > 0 ? "+" : ""}${gains[index]} dB`}</output>
            <div mix={slider.control()}>
              <div mix={slider.track()}>
                <div mix={slider.indicator()} />
                <div mix={slider.thumb({ index: 0 })}>
                  <input aria-label={`${band} gain`} mix={slider.thumbInput({ index: 0 })} />
                </div>
              </div>
            </div>
            <span>{band}</span>
          </div>
        </slider.Context>
      ))}
    </div>
  )
})
