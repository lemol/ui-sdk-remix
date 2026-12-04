import { clientEntry, type Handle } from "remix/component"
import { input, inputGroup } from "ui-sdk-remix/input"

export const InputMixins = clientEntry(import.meta.url, function InputMixins(handle: Handle) {
  let last = "none yet"

  return () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", width: "min(100%, 20rem)" }}>
      <label for="input-mixins-city">City</label>
      <inputGroup.Context>
        <div mix={inputGroup.group()}>
          <input.Context>
            <input
              id="input-mixins-city"
              name="city"
              defaultValue="Lisbon"
              autocomplete="address-level2"
              mix={[
                input.root(),
                input.onValueChange((event) => {
                  last = `"${event.value}" (${event.reason})`
                  handle.update()
                }),
              ]}
            />
          </input.Context>
          <button mix={inputGroup.clear()} aria-label="Clear city">
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
              <path d="m4 4 8 8M12 4l-8 8" />
            </svg>
          </button>
        </div>
      </inputGroup.Context>
      <p style={{ margin: 0 }}>
        <small>Last change: {last}</small>
      </p>
    </div>
  )
})
