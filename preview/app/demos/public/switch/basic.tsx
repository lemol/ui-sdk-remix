import { clientEntry } from "remix/component"
import { Field, FieldDescription, FieldLabel } from "ui-sdk-remix/field"
import { Switch, SwitchThumb } from "ui-sdk-remix/switch"

const settings = [
  { name: "airplane", label: "Airplane mode", description: "Turns off every wireless connection.", checked: false },
  { name: "wifi", label: "Wi-Fi", description: "Connected to Home.", checked: true },
  { name: "bluetooth", label: "Bluetooth", description: "Managed by your organization.", checked: true, disabled: true },
]

export const SwitchDemo = clientEntry(import.meta.url, function SwitchDemo() {
  return () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem", width: "min(100%, 20rem)" }}>
      {settings.map((setting) => (
        <Field key={setting.name} name={setting.name} disabled={setting.disabled}>
          <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem", flex: 1 }}>
              <FieldLabel>{setting.label}</FieldLabel>
              <FieldDescription>{setting.description}</FieldDescription>
            </div>
            <Switch defaultChecked={setting.checked}>
              <SwitchThumb />
            </Switch>
          </div>
        </Field>
      ))}
    </div>
  )
})
