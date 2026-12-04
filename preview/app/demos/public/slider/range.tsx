import { clientEntry } from "remix/component"
import { Field, FieldLabel } from "ui-sdk-remix/field"
import { Slider, SliderControl, SliderIndicator, SliderThumb, SliderTrack, SliderValue } from "ui-sdk-remix/slider"

export const SliderRange = clientEntry(import.meta.url, function SliderRange() {
  return () => (
    <Field>
      <Slider
        name="price"
        defaultValue={[40, 160]}
        min={0}
        max={200}
        step={5}
        minStepsBetweenThumbs={2}
        format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
      >
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <FieldLabel>Price</FieldLabel>
          <SliderValue />
        </div>
        <SliderControl>
          <SliderTrack>
            <SliderIndicator />
            <SliderThumb index={0} aria-label="Minimum price" />
            <SliderThumb index={1} aria-label="Maximum price" />
          </SliderTrack>
        </SliderControl>
      </Slider>
    </Field>
  )
})
