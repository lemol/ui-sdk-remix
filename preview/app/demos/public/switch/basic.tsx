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
    <div class="switch-list">
      {settings.map((setting) => (
        <Field key={setting.name} name={setting.name} disabled={setting.disabled} class="switch-field">
          <div class="switch-text">
            <FieldLabel class="switch-label">{setting.label}</FieldLabel>
            <FieldDescription class="switch-description">{setting.description}</FieldDescription>
          </div>
          <Switch class="switch" defaultChecked={setting.checked}>
            <SwitchThumb class="switch-thumb" />
          </Switch>
        </Field>
      ))}
    </div>
  )
})
