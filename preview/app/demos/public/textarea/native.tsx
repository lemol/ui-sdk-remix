import { clientEntry, type Handle } from "remix/component"
import { field } from "ui-sdk-remix/field/native"
import { textarea } from "ui-sdk-remix/textarea/native"

const limit = 280

export const NativeTextareaDemo = clientEntry(import.meta.url, function NativeTextareaDemo(handle: Handle) {
  let bio = "Mathematician and writer, chiefly known for work on the Analytical Engine."
  return () => (
    <field.Context>
      <div mix={field.root()} style={{ width: "min(100%, 22rem)" }}>
        <label mix={field.label()}>Bio</label>
        <textarea.Context value={bio}>
          <textarea
            name="bio"
            maxLength={limit}
            mix={[
              field.control(),
              textarea.root(),
              textarea.onValueChange((event) => {
                bio = event.value
                handle.update()
              }),
            ]}
          />
        </textarea.Context>
        <p mix={field.description()} style={{ display: "flex", justifyContent: "space-between", gap: "1rem" }}>
          <span>Grows as you type.</span>
          <span>
            {bio.length}/{limit}
          </span>
        </p>
      </div>
    </field.Context>
  )
})
