import { clientEntry, css, type Handle } from "remix/component"
import { checkbox } from "ui-sdk-remix/checkbox"

const row = css({ display: "flex", alignItems: "center", gap: "0.5rem" })

export const CheckboxMixins = clientEntry(import.meta.url, function CheckboxMixins(handle: Handle) {
  let checked: boolean | "indeterminate" = false

  return () => (
    <form>
      <checkbox.Context name="terms" value="accepted">
        <div
          mix={[
            row,
            checkbox.onCheckedChange((event) => {
              checked = event.value
              handle.update()
            }),
          ]}
        >
          <button id="terms" mix={checkbox.root()}>
            <span mix={checkbox.indicator()} />
          </button>
          <input mix={checkbox.input()} />
          <label for="terms">I accept the terms</label>
        </div>
      </checkbox.Context>
      <p>
        Checked: <code>{String(checked)}</code>
      </p>
    </form>
  )
})
