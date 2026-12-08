import { clientEntry, on, type Handle } from "remix/component"
import { colorPicker } from "ui-sdk-remix/color-picker/native"
import { input } from "ui-sdk-remix/input/native"

const presets = ["#ef4444", "#f97316", "#eab308", "#22c55e", "#06b6d4", "#3b82f6", "#8b5cf6", "#ec4899"]

export const NativeColorPickerDemo = clientEntry(import.meta.url, function NativeColorPickerDemo(handle: Handle) {
  let color = "#3b82f6"
  // What's typed in the text field, which is a color only once it's whole.
  let typed = color

  function pick(next: string) {
    color = typed = next
    handle.update()
  }

  return () => (
    <div class="color-field">
      <div>
        <colorPicker.Context value={color}>
          {/* The swatch is the input: a press opens the browser's own color picker. */}
          <input aria-label="Color" name="accent" mix={[colorPicker.root(), colorPicker.onValueChange((event) => pick(event.value))]} />
        </colorPicker.Context>
        <input.Context value={typed}>
          <input
            aria-label="Hex color"
            pattern="#[0-9a-fA-F]{6}"
            spellcheck={false}
            mix={[
              input.root(),
              input.onValueChange((event) => {
                typed = event.value
                if (/^#[0-9a-f]{6}$/i.test(typed)) color = typed.toLowerCase()
                handle.update()
              }),
            ]}
          />
        </input.Context>
      </div>
      <div role="group" aria-label="Presets">
        {presets.map((preset) => (
          <button
            key={preset}
            type="button"
            aria-label={preset}
            aria-pressed={preset === color ? "true" : "false"}
            style={{ "--swatch": preset }}
            mix={on("click", () => pick(preset))}
          />
        ))}
      </div>
    </div>
  )
})
