import { clientEntry } from "remix/component"
import { Slider, SliderControl, SliderIndicator, SliderThumb, SliderTrack, SliderValue } from "ui-sdk-remix/slider"

export const SliderRange = clientEntry(import.meta.url, function SliderRange() {
  return () => (
    <Slider
      class="slider"
      name="price"
      defaultValue={[40, 160]}
      min={0}
      max={200}
      step={5}
      minStepsBetweenThumbs={2}
      format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
    >
      <div class="slider-header">
        <span class="slider-label">Price</span>
        <SliderValue class="slider-value" />
      </div>
      <SliderControl class="slider-control">
        <SliderTrack class="slider-track">
          <SliderIndicator class="slider-indicator" />
        </SliderTrack>
        <SliderThumb class="slider-thumb" index={0} aria-label="Minimum price" />
        <SliderThumb class="slider-thumb" index={1} aria-label="Maximum price" />
      </SliderControl>
    </Slider>
  )
})
