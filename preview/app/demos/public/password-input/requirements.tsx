import { clientEntry, type Handle } from "remix/component"
import { field } from "ui-sdk-remix/field"
import { passwordInput } from "ui-sdk-remix/password-input"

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
      <field.Context name="new-password">
        <div mix={field.root()} style={{ width: "min(100%, 20rem)" }}>
          <label mix={field.label()}>New password</label>
          <passwordInput.Context
            name="new-password"
            autoComplete="new-password"
            value={password}
            controlId="password-input-new"
          >
            <div
              mix={[
                passwordInput.root(),
                passwordInput.onValueChange((event) => {
                  password = event.value
                  handle.update()
                }),
              ]}
            >
              {/* Remix writes the controlled value, from `value`. */}
              <input id="password-input-new" value={password} mix={[field.control(), passwordInput.control()]} />
              <button aria-label="Show password" mix={passwordInput.toggle()} />
            </div>
          </passwordInput.Context>
          <p mix={field.description()}>
            {rules.map((rule) => {
              const met = rule.test(password)
              return (
                <span key={rule.label} data-met={met ? "" : undefined} style={{ display: "block" }}>
                  <span aria-hidden="true">{met ? "✓" : "○"}</span> {rule.label}
                  <span data-slot="visually-hidden">{met ? ", done" : ", not yet"}</span>
                </span>
              )
            })}
          </p>
        </div>
      </field.Context>
    )
  },
)
