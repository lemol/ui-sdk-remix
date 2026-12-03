import { clientEntry, type Handle } from "remix/component"
import { Field, FieldDescription, FieldLabel } from "ui-sdk-remix/field"
import { PasswordInput, PasswordInputControl, PasswordInputToggle } from "ui-sdk-remix/password-input"

const rules = [
  { label: "At least 10 characters", test: (value: string) => value.length >= 10 },
  { label: "A number", test: (value: string) => /\d/.test(value) },
  { label: "An uppercase letter", test: (value: string) => /[A-Z]/.test(value) },
]

export const PasswordInputRequirements = clientEntry(
  import.meta.url,
  function PasswordInputRequirements(handle: Handle) {
    let password = ""
    return () => (
      <Field name="new-password" class="password-field">
        <FieldLabel class="password-label">New password</FieldLabel>
        <PasswordInput
          class="password"
          autoComplete="new-password"
          value={password}
          onValueChange={(next) => {
            password = next
            handle.update()
          }}
        >
          <PasswordInputControl class="password-control" />
          <PasswordInputToggle class="password-toggle password-toggle-text" aria-label="Show password">
            {(state) => (state.visible ? "Hide" : "Show")}
          </PasswordInputToggle>
        </PasswordInput>
        <FieldDescription class="password-rules">
          {rules.map((rule) => {
            const met = rule.test(password)
            return (
              <span key={rule.label} class="password-rule" data-met={met ? "" : undefined}>
                <span aria-hidden="true">{met ? "✓" : "○"}</span> {rule.label}
                <span class="visually-hidden">{met ? ", done" : ", not yet"}</span>
              </span>
            )
          })}
        </FieldDescription>
      </Field>
    )
  },
)
