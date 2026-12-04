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
      <Field name="new-password" style={{ width: "min(100%, 20rem)" }}>
        <FieldLabel>New password</FieldLabel>
        <PasswordInput
          autoComplete="new-password"
          value={password}
          onValueChange={(next) => {
            password = next
            handle.update()
          }}
        >
          <PasswordInputControl />
          <PasswordInputToggle aria-label="Show password" />
        </PasswordInput>
        <FieldDescription>
          {rules.map((rule) => {
            const met = rule.test(password)
            return (
              <span key={rule.label} data-met={met ? "" : undefined} style={{ display: "block" }}>
                <span aria-hidden="true">{met ? "✓" : "○"}</span> {rule.label}
                <span data-slot="visually-hidden">{met ? ", done" : ", not yet"}</span>
              </span>
            )
          })}
        </FieldDescription>
      </Field>
    )
  },
)
