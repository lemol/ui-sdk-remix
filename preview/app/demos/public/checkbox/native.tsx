import { clientEntry } from "remix/component"
import { checkbox } from "ui-sdk-remix/checkbox/native"
import { field } from "ui-sdk-remix/field/native"

export const NativeCheckboxDemo = clientEntry(import.meta.url, function NativeCheckboxDemo() {
  return () => (
    <field.Context>
      <div mix={field.root()}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: "0.5rem" }}>
          <checkbox.Context defaultValue={true}>
            {/* The checkbox is the input itself: the field gives it its id and description. */}
            <input name="terms" mix={[field.control(), checkbox.root()]} />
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
