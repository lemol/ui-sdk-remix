import { clientEntry, type Handle } from "remix/component"
import { colorPicker } from "ui-sdk-remix/color-picker"

const presets = ["#ef4444", "#f97316", "#eab308", "#22c55e", "#06b6d4", "#3b82f6", "#8b5cf6", "#ec4899"]

export const ColorPickerDemo = clientEntry(import.meta.url, function ColorPickerDemo(handle: Handle) {
  let color = "#3b82f6"

  return () => (
    <colorPicker.Context name="accent" value={color}>
      <div
        mix={[
          colorPicker.root(),
          colorPicker.onValueChange((event) => {
            color = event.value
            handle.update()
          }),
        ]}
      >
        <div mix={colorPicker.area()}>
          <div mix={colorPicker.areaThumb()} />
        </div>
        <div>
          <div mix={colorPicker.swatch()} />
          <div>
            {(["hue", "alpha"] as const).map((channel) => (
              <colorPicker.SliderContext key={channel} channel={channel}>
                <div mix={colorPicker.slider()}>
                  <div mix={colorPicker.sliderThumb()} />
                </div>
              </colorPicker.SliderContext>
            ))}
          </div>
        </div>
        <input aria-label="Color" mix={colorPicker.input()} />
        <div aria-label="Presets" mix={colorPicker.swatches()}>
          {presets.map((preset) => (
            <button key={preset} aria-label={preset} mix={colorPicker.swatchItem({ value: preset })} />
          ))}
        </div>
        {/* The hidden input a form submits the color with. */}
        <input mix={colorPicker.hiddenInput()} />
      </div>
    </colorPicker.Context>
  )
})
