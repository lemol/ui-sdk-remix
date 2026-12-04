import { clientEntry, type Handle } from "remix/component"
import { field } from "ui-sdk-remix/field"
import { textarea } from "ui-sdk-remix/textarea"

const limit = 280

export const TextareaDemo = clientEntry(import.meta.url, function TextareaDemo(handle: Handle) {
  let bio = "Mathematician and writer, chiefly known for work on the Analytical Engine."
  return () => (
    <field.Context name="bio">
      <div mix={field.root()} style={{ width: "min(100%, 22rem)" }}>
        <label mix={field.label()}>Bio</label>
        <textarea.Context value={bio} autoResize>
          {/* Remix writes the controlled value, from `value`. */}
          <textarea
            name="bio"
            maxLength={limit}
            value={bio}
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
