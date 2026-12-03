import { clientEntry } from "remix/component"
import { Field, FieldLabel } from "ui-sdk-remix/field"
import { PasswordInput, PasswordInputControl, PasswordInputToggle } from "ui-sdk-remix/password-input"

export const PasswordInputDemo = clientEntry(import.meta.url, function PasswordInputDemo() {
  return () => (
    <Field name="password" class="password-field">
      <FieldLabel class="password-label">Password</FieldLabel>
      <PasswordInput class="password" defaultValue="correct horse battery">
        <PasswordInputControl class="password-control" />
        <PasswordInputToggle class="password-toggle" aria-label="Show password">
          {(state) =>
            state.visible ? (
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M2 2l12 12M6.6 6.6a2 2 0 0 0 2.8 2.8M4.2 4.4C2.9 5.3 2 6.6 1.5 8c1 2.8 3.6 4.5 6.5 4.5 1.3 0 2.5-.3 3.5-.9M7 3.6c.3 0 .7-.1 1-.1 2.9 0 5.5 1.7 6.5 4.5-.3.9-.8 1.7-1.4 2.4" />
              </svg>
            ) : (
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M1.5 8C2.5 5.2 5.1 3.5 8 3.5s5.5 1.7 6.5 4.5c-1 2.8-3.6 4.5-6.5 4.5S2.5 10.8 1.5 8z" />
                <circle cx="8" cy="8" r="2" />
              </svg>
            )
          }
        </PasswordInputToggle>
      </PasswordInput>
      <p class="password-capslock">Caps Lock is on.</p>
    </Field>
  )
})
