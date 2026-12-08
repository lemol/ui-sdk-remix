import { clientEntry, type Handle } from "remix/component"
import { timeInput } from "ui-sdk-remix/time-input/native"
import { field } from "ui-sdk-remix/field/native"

export const NativeTimeInputDemo = clientEntry(import.meta.url, function NativeTimeInputDemo(handle: Handle) {
  let value = "09:30"

  return () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
      <field.Context>
        <div mix={field.root()}>
          <label mix={field.label()}>Wake-up alarm</label>
          <timeInput.Context defaultValue="09:30">
            {/* The browser splits the time into parts, with or without AM and PM as in the habits of the user's locale. */}
            <input
              name="alarm"
              mix={[
                field.control(),
                timeInput.root(),
                timeInput.onValueChange((event) => {
                  value = event.value
                  handle.update()
                }),
              ]}
            />
          </timeInput.Context>
        </div>
      </field.Context>
      <output>
        Value: <code>{value || "null"}</code>
      </output>
    </div>
  )
})
