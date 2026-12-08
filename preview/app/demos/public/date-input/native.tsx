import { clientEntry, type Handle } from "remix/component"
import { dateInput } from "ui-sdk-remix/date-input/native"
import { field } from "ui-sdk-remix/field/native"

export const NativeDateInputDemo = clientEntry(import.meta.url, function NativeDateInputDemo(handle: Handle) {
  let value = "1990-06-15"

  return () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
      <field.Context>
        <div mix={field.root()}>
          <label mix={field.label()}>Date of birth</label>
          <dateInput.Context defaultValue="1990-06-15">
            {/* The browser splits the date into parts, in the order and the language of the user's locale. */}
            <input
              name="birthday"
              max="2025-12-31"
              mix={[
                field.control(),
                dateInput.root(),
                dateInput.onValueChange((event) => {
                  value = event.value
                  handle.update()
                }),
              ]}
            />
          </dateInput.Context>
          <p mix={field.description()}>Type it, or use the arrow keys on each part.</p>
        </div>
      </field.Context>
      <output>
        Value: <code>{value || "null"}</code>
      </output>
    </div>
  )
})
