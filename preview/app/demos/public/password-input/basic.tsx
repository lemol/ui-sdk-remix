import { clientEntry } from "remix/component"
import { Field, FieldLabel } from "ui-sdk-remix/field"
import { PasswordInput, PasswordInputControl, PasswordInputToggle } from "ui-sdk-remix/password-input"

export const PasswordInputDemo = clientEntry(import.meta.url, function PasswordInputDemo() {
  return () => (
    <Field name="password" style={{ width: "min(100%, 20rem)" }}>
      <FieldLabel>Password</FieldLabel>
      <PasswordInput defaultValue="correct horse battery">
        {(state) => (
          <>
            <PasswordInputControl />
            {state.capsLock && <span>Caps Lock is on</span>}
            <PasswordInputToggle aria-label="Show password" />
          </>
        )}
      </PasswordInput>
    </Field>
  )
})
