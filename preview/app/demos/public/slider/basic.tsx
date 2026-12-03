import { clientEntry } from "remix/component"
import { Field, FieldLabel } from "ui-sdk-remix/field"
import { Slider, SliderControl, SliderIndicator, SliderThumb, SliderTrack, SliderValue } from "ui-sdk-remix/slider"

export const SliderDemo = clientEntry(import.meta.url, function SliderDemo() {
  return () => (
    <Field class="slider-field" name="volume">
      <Slider class="slider" defaultValue={40}>
        <div class="slider-header">
          <FieldLabel class="slider-label">Volume</FieldLabel>
          <SliderValue class="slider-value" />
        </div>
        <SliderControl class="slider-control">
          <SliderTrack class="slider-track">
            <SliderIndicator class="slider-indicator" />
          </SliderTrack>
          <SliderThumb class="slider-thumb" />
        </SliderControl>
      </Slider>
    </Field>
  )
})
