import { clientEntry, type Handle } from "remix/component"
import { Field, FieldDescription, FieldLabel } from "ui-sdk-remix/field"
import { Textarea } from "ui-sdk-remix/textarea"

const limit = 280

export const TextareaDemo = clientEntry(import.meta.url, function TextareaDemo(handle: Handle) {
  let bio = "Mathematician and writer, chiefly known for work on the Analytical Engine."
  return () => (
    <Field name="bio" style={{ width: "min(100%, 22rem)" }}>
      <FieldLabel>Bio</FieldLabel>
      <Textarea
        autoResize
        maxLength={limit}
        value={bio}
        onValueChange={(next) => {
          bio = next
          handle.update()
        }}
      />
      <FieldDescription style={{ display: "flex", justifyContent: "space-between", gap: "1rem" }}>
        <span>Grows as you type.</span>
        <span>
          {bio.length}/{limit}
        </span>
      </FieldDescription>
    </Field>
  )
})
