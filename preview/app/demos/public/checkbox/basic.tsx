import { clientEntry } from "remix/component"
import { checkbox } from "ui-sdk-remix/checkbox"
import { field } from "ui-sdk-remix/field"

export const CheckboxDemo = clientEntry(import.meta.url, function CheckboxDemo() {
  return () => (
    <field.Context name="terms">
      <div mix={field.root()}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: "0.5rem" }}>
          <checkbox.Context name="terms" defaultChecked>
            {/* The field's control mixin first, then the checkbox's own. */}
            <button mix={[field.control(), checkbox.root()]}>
              <span mix={checkbox.indicator()} />
            </button>
            <input mix={checkbox.input()} />
          </checkbox.Context>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
            <label mix={field.label()}>Accept terms and conditions</label>
            <p mix={field.description()}>You agree to our terms of service and privacy policy.</p>
          </div>
        </div>
      </div>
    </field.Context>
  )
})
