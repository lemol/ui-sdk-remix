import { clientEntry, type Handle } from "remix/component"
import { field } from "ui-sdk-remix/field/native"
import { slider } from "ui-sdk-remix/slider/native"

export const NativeSliderDemo = clientEntry(import.meta.url, function NativeSliderDemo(handle: Handle) {
  let volume = 40

  return () => (
    <field.Context>
      <div mix={field.root()}>
        <div class="slider-field">
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <label mix={field.label()}>Volume</label>
            <output class="slider-value">{volume}</output>
          </div>
          <slider.Context value={volume}>
            {/* The stylesheet fills the track up to --slider-fill, which CSS can't read from the input. */}
            <input
              name="volume"
              style={{ "--slider-fill": `${volume}%` }}
              mix={[
                field.control(),
                slider.root(),
                slider.onValueChange((event) => {
                  volume = event.value
                  handle.update()
                }),
              ]}
            />
          </slider.Context>
        </div>
      </div>
    </field.Context>
  )
})
