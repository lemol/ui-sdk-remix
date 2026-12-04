import { clientEntry, type Handle } from "remix/component"
import { field } from "ui-sdk-remix/field"
import { slider } from "ui-sdk-remix/slider"

/** The value as text, formatted for the page's locale: read from the nearest slider. */
function ValueText(handle: Handle) {
  return () => slider.read(handle).slotState("value").text
}

export const SliderDemo = clientEntry(import.meta.url, function SliderDemo() {
  return () => (
    <field.Context name="volume">
      <div mix={field.root()}>
        <slider.Context name="volume" defaultValue={40}>
          <div mix={slider.root()}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <label mix={field.label()}>Volume</label>
              <output mix={slider.value()}>
                <ValueText />
              </output>
            </div>
            <div mix={slider.control()}>
              <div mix={slider.track()}>
                <div mix={slider.indicator()} />
                <div mix={slider.thumb({ index: 0 })}>
                  {/* The field's control mixin goes first: the range input takes the field's id and label. */}
                  <input mix={[field.control(), slider.thumbInput({ index: 0 })]} />
                </div>
              </div>
            </div>
            <input mix={slider.input()} />
          </div>
        </slider.Context>
      </div>
    </field.Context>
  )
})
