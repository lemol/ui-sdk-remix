import { clientEntry } from "remix/component"
import { Field, FieldLabel } from "ui-sdk-remix/field"
import { Slider, SliderControl, SliderIndicator, SliderThumb, SliderTrack, SliderValue } from "ui-sdk-remix/slider"

export const SliderDemo = clientEntry(import.meta.url, function SliderDemo() {
  return () => (
    <Field name="volume">
      <Slider defaultValue={40}>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <FieldLabel>Volume</FieldLabel>
          <SliderValue />
        </div>
        <SliderControl>
          <SliderTrack>
            <SliderIndicator />
            <SliderThumb />
          </SliderTrack>
        </SliderControl>
      </Slider>
    </Field>
  )
})
