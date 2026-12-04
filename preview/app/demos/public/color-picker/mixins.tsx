import { clientEntry, on, type Handle } from "remix/component"
import { colorPicker } from "ui-sdk-remix/color-picker"

export const ColorPickerMixins = clientEntry(import.meta.url, function ColorPickerMixins(handle: Handle) {
  let committed = "#e11d48"
  let submitted = ""

  return () => (
    <form
      style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}
      mix={on("submit", (event) => {
        event.preventDefault()
        submitted = new URLSearchParams(new FormData(event.currentTarget) as never).toString()
        handle.update()
      })}
    >
      <colorPicker.Context name="highlight" defaultValue={committed} space="hsl" format="hex">
        <div
          mix={[
            colorPicker.root(),
            colorPicker.onValueCommit((event) => {
              committed = event.value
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
              <colorPicker.SliderContext channel="hue">
                <div aria-label="Hue" mix={colorPicker.slider()}>
                  <div mix={colorPicker.sliderThumb()} />
                </div>
              </colorPicker.SliderContext>
            </div>
          </div>
          <input aria-label="Highlight color" mix={colorPicker.input()} />
          <input mix={colorPicker.hiddenInput()} />
        </div>
      </colorPicker.Context>
      <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
        <button type="submit">Save</button>
        <output>{submitted}</output>
      </div>
      <small>
        Committed: <code>{committed}</code>
      </small>
    </form>
  )
})
