import { clientEntry, on, type Handle } from "remix/component"
import { Field, FieldDescription, FieldError, FieldLabel } from "ui-sdk-remix/field"
import { Input } from "ui-sdk-remix/input"

export const FieldDemo = clientEntry(import.meta.url, function FieldDemo(handle: Handle) {
  let subscribed: string | null = null
  return () => (
    <form
      class="field-form"
      mix={on("submit", (event) => {
        event.preventDefault()
        subscribed = String(new FormData(event.currentTarget).get("email"))
        handle.update()
      })}
    >
      <Field name="email" class="field">
        <FieldLabel class="field-label">Email</FieldLabel>
        <Input class="field-input" type="email" placeholder="you@example.com" required />
        <FieldDescription class="field-description">We'll send the newsletter here, once a month.</FieldDescription>
        <FieldError class="field-error" match="valueMissing">
          Enter your email.
        </FieldError>
        <FieldError class="field-error" match="typeMismatch">
          That doesn't look like an email.
        </FieldError>
      </Field>
      <button type="submit" class="field-button">
        Subscribe
      </button>
      {subscribed && (
        <p class="field-result" role="status">
          Subscribed as {subscribed}.
        </p>
      )}
    </form>
  )
})
