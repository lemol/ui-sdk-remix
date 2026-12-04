import { clientEntry, css, type Handle } from "remix/component"
import { slider } from "ui-sdk-remix/slider"

const header = css({ display: "flex", justifyContent: "space-between" })

/** The range as text, read from the nearest slider. */
function RangeText(handle: Handle) {
  return () => slider.read(handle).slotState("value").text
}

export const SliderMixins = clientEntry(import.meta.url, function SliderMixins(handle: Handle) {
  let committed = "20 – 80"

  return () => (
    <slider.Context
      defaultValue={[20, 80]}
      minStepsBetweenThumbs={10}
      name="price"
    >
      <div
        style={{ width: "min(100%, 20rem)" }}
        mix={[
          slider.root(),
          slider.onValueCommit((event) => {
            committed = (event.value as number[]).join(" – ")
            handle.update()
          }),
        ]}
      >
        <div mix={header}>
          <span id="price-label">Price</span>
          <output mix={slider.value()}>
            <RangeText />
          </output>
        </div>
        <div mix={slider.control()}>
          <div mix={slider.track()}>
            <div mix={slider.indicator()} />
            {[0, 1].map((index) => (
              <div key={index} mix={slider.thumb({ index })}>
                <input mix={slider.thumbInput({ index })} aria-labelledby="price-label" />
              </div>
            ))}
          </div>
        </div>
        <p>
          <small>Committed: {committed}</small>
        </p>
      </div>
    </slider.Context>
  )
})
