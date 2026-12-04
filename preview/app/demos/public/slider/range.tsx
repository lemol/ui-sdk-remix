import { clientEntry, type Handle } from "remix/component"
import { field } from "ui-sdk-remix/field"
import { slider } from "ui-sdk-remix/slider"

const thumbs = ["Minimum price", "Maximum price"]

/** The range as text, formatted with the slider's `format`: read from the nearest slider. */
function ValueText(handle: Handle) {
  return () => slider.read(handle).slotState("value").text
}

export const SliderRange = clientEntry(import.meta.url, function SliderRange() {
  return () => (
    <field.Context>
      <div mix={field.root()}>
        <slider.Context
          name="price"
          defaultValue={[40, 160]}
          min={0}
          max={200}
          step={5}
          minStepsBetweenThumbs={2}
          format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
        >
          {/* A range has a thumb per value, so the field labels the slider's root, not one thumb. */}
          <div mix={[field.control(), slider.root()]}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <label mix={field.label()}>Price</label>
              <output mix={slider.value()}>
                <ValueText />
              </output>
            </div>
            <div mix={slider.control()}>
              <div mix={slider.track()}>
                <div mix={slider.indicator()} />
                {thumbs.map((label, index) => (
                  <div key={label} mix={slider.thumb({ index })}>
                    <input aria-label={label} mix={slider.thumbInput({ index })} />
                  </div>
                ))}
              </div>
            </div>
            <input mix={slider.input()} />
          </div>
        </slider.Context>
      </div>
    </field.Context>
  )
})
