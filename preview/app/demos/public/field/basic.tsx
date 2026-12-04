import { clientEntry, on, type Handle } from "remix/component"
import { Button } from "ui-sdk-remix/button"
import { Field, FieldDescription, FieldError, FieldLabel } from "ui-sdk-remix/field"
import { Input } from "ui-sdk-remix/input"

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
      <Field name="email">
        <FieldLabel>Email</FieldLabel>
        <Input type="email" placeholder="you@example.com" required />
        <FieldDescription>We'll send the newsletter here, once a month.</FieldDescription>
        <FieldError match="valueMissing">Enter your email.</FieldError>
        <FieldError match="typeMismatch">That doesn't look like an email.</FieldError>
      </Field>
      <Button type="submit" data-variant="solid" style={{ alignSelf: "flex-start" }}>
        Subscribe
      </Button>
      {subscribed && (
        <p role="status" style={{ margin: 0 }}>
          Subscribed as {subscribed}.
        </p>
      )}
    </form>
  )
})
