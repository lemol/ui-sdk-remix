import { clientEntry, on, type Handle } from "remix/component"
import { button } from "ui-sdk-remix/button"
import { field } from "ui-sdk-remix/field"
import { input } from "ui-sdk-remix/input"

export const FieldDemo = clientEntry(import.meta.url, function FieldDemo(handle: Handle) {
  let subscribed: string | null = null
  return () => (
    <form
      style={{ display: "flex", flexDirection: "column", gap: "1rem", width: "min(100%, 20rem)" }}
      mix={on("submit", (event) => {
        event.preventDefault()
        subscribed = String(new FormData(event.currentTarget).get("email"))
        handle.update()
      })}
    >
      <field.Context name="email">
        <div mix={field.root()}>
          <label mix={field.label()}>Email</label>
          {/* The field's control mixin first, then the input's own. */}
          <input.Context>
            <input
              type="email"
              name="email"
              placeholder="you@example.com"
              required
              mix={[field.control(), input.root()]}
            />
          </input.Context>
          <p mix={field.description()}>We'll send the newsletter here, once a month.</p>
          <div mix={field.error({ value: "missing", match: "valueMissing" })}>Enter your email.</div>
          <div mix={field.error({ value: "type", match: "typeMismatch" })}>That doesn't look like an email.</div>
        </div>
      </field.Context>
      <button.Context>
        <button type="submit" data-variant="solid" style={{ alignSelf: "flex-start" }} mix={button.root()}>
          Subscribe
        </button>
      </button.Context>
      {subscribed && (
        <p role="status" style={{ margin: 0 }}>
          Subscribed as {subscribed}.
        </p>
      )}
    </form>
  )
})
