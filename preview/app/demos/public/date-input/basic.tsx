import { clientEntry, type Handle } from "remix/component"
import { dateInput } from "ui-sdk-remix/date-input"
import { field } from "ui-sdk-remix/field"

/**
 * The segments, read from the nearest date input: an `input` for each one you
 * type in, and a `span` for the text between them. Each segment's `key` is
 * its `id`, which tells the parts apart.
 */
function Segments(handle: Handle) {
  return () =>
    dateInput
      .read(handle)
      .slotState("root")
      .segments.map((segment) =>
        segment.editable ? (
          <input key={segment.key} mix={dateInput.segment({ segment, id: segment.key })} />
        ) : (
          <span key={segment.key} mix={dateInput.segment({ segment, id: segment.key })}>
            {segment.text}
          </span>
        ),
      )
}

export const DateInputDemo = clientEntry(import.meta.url, function DateInputDemo(handle: Handle) {
  let value: string | null = "1990-06-15"

  return () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
      <field.Context name="birthday">
        <div mix={field.root()}>
          <label mix={field.label()}>Date of birth</label>
          <dateInput.Context name="birthday" locale="en-US" max="2025-12-31" defaultValue="1990-06-15">
            {/* The field's control mixin goes first, then the date input's own: what `<DateInput>` does inside a `<Field>`. */}
            <div
              mix={[
                field.control(),
                dateInput.root(),
                dateInput.onValueChange((event) => {
                  value = event.value
                  handle.update()
                }),
              ]}
            >
              <Segments />
              <input mix={dateInput.hiddenInput()} />
            </div>
          </dateInput.Context>
          <p mix={field.description({ value: "hint" })}>Type it, or use the arrow keys on each part.</p>
        </div>
      </field.Context>
      <output>
        Value: <code>{value ?? "null"}</code>
      </output>
    </div>
  )
})
