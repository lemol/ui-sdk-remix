import { clientEntry, type Handle } from "remix/component"
import { field } from "ui-sdk-remix/field"
import { passwordInput } from "ui-sdk-remix/password-input"

/** A warning while Caps Lock is on, read from the nearest password input. */
function CapsLock(handle: Handle) {
  return () => (passwordInput.read(handle).state.capsLock ? <span>Caps Lock is on</span> : null)
}

export const PasswordInputDemo = clientEntry(import.meta.url, function PasswordInputDemo() {
  return () => (
    <field.Context name="password">
      <div mix={field.root()} style={{ width: "min(100%, 20rem)" }}>
        <label mix={field.label()}>Password</label>
        <passwordInput.Context name="password" controlId="password-input-demo">
          <div mix={passwordInput.root()}>
            <input
              id="password-input-demo"
              defaultValue="correct horse battery"
              mix={[field.control(), passwordInput.control()]}
            />
            <CapsLock />
            <button aria-label="Show password" mix={passwordInput.toggle()} />
          </div>
        </passwordInput.Context>
      </div>
    </field.Context>
  )
})
