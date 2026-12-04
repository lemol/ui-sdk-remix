import { clientEntry, on, type Handle } from "remix/component"
import { field } from "ui-sdk-remix/field"
import { input } from "ui-sdk-remix/input"

/** The browser's message for the field's current problem, read from the nearest field. */
function Message(handle: Handle) {
  return () => field.read(handle).slotState("error", { value: "any" }).message
}

export const FieldMixins = clientEntry(import.meta.url, function FieldMixins(handle: Handle) {
  let claimed: string | null = null

  return () => (
    <form
      noValidate
      style={{ display: "flex", flexDirection: "column", gap: "1rem", width: "min(100%, 20rem)" }}
      mix={on("submit", (event) => {
        event.preventDefault()
        if (!event.currentTarget.checkValidity()) return
        claimed = String(new FormData(event.currentTarget).get("handle"))
        handle.update()
      })}
    >
      <field.Context name="handle">
        <div mix={field.root()}>
          <label mix={field.label()}>Handle</label>
          {/* The field's control mixin goes first, then the input's own: what `<Input>` does inside a `<Field>`. */}
          <input.Context>
            <input
              name="handle"
              required
              minLength={3}
              pattern="[a-z0-9]+(-[a-z0-9]+)*"
              placeholder="ada-lovelace"
              mix={[field.control(), input.root()]}
            />
          </input.Context>
          <p mix={field.description({ value: "hint" })}>Lowercase letters, digits and dashes.</p>
          <div mix={field.error({ value: "pattern", match: "patternMismatch" })}>
            Only lowercase letters, digits and dashes.
          </div>
          <div mix={field.error({ value: "other", match: "valueMissing" })}>
            <Message />
          </div>
        </div>
      </field.Context>
      <button type="submit" data-slot="button" data-variant="solid" style={{ alignSelf: "flex-start" }}>
        Claim
      </button>
      {claimed && (
        <p role="status" style={{ margin: 0 }}>
          ui-sdk.dev/@{claimed} is yours.
        </p>
      )}
    </form>
  )
})
