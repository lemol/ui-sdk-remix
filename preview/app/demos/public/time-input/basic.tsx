import { clientEntry, type Handle } from "remix/component"
import { field } from "ui-sdk-remix/field"
import { timeInput } from "ui-sdk-remix/time-input"

/**
 * The segments, read from the nearest time input: an `input` for each one you
 * type in, and a `span` for the text between them. Each segment's `key` is
 * its `id`, which tells the parts apart.
 */
function Segments(handle: Handle) {
  return () =>
    timeInput
      .read(handle)
      .slotState("root")
      .segments.map((segment) =>
        segment.editable ? (
          <input key={segment.key} mix={timeInput.segment({ segment, id: segment.key })} />
        ) : (
          <span key={segment.key} mix={timeInput.segment({ segment, id: segment.key })}>
            {segment.text}
          </span>
        ),
      )
}

export const TimeInputDemo = clientEntry(import.meta.url, function TimeInputDemo(handle: Handle) {
  let value: string | null = "09:30"

  return () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
      <field.Context name="alarm">
        <div mix={field.root()}>
          <label mix={field.label()}>Wake-up alarm</label>
          <timeInput.Context name="alarm" locale="en-US" defaultValue="09:30">
            {/* The field's control mixin goes first, then the time input's own: what `<TimeInput>` does inside a `<Field>`. */}
            <div
              mix={[
                field.control(),
                timeInput.root(),
                timeInput.onValueChange((event) => {
                  value = event.value
                  handle.update()
                }),
              ]}
            >
              <Segments />
              <input mix={timeInput.hiddenInput()} />
            </div>
          </timeInput.Context>
        </div>
      </field.Context>
      <output>
        Value: <code>{value ?? "null"}</code>
      </output>
    </div>
  )
})
