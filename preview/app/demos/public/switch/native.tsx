import { clientEntry } from "remix/component"
import { field } from "ui-sdk-remix/field/native"
import { switchControl } from "ui-sdk-remix/switch/native"

const settings = [
  { name: "airplane", label: "Airplane mode", description: "Turns off every wireless connection.", checked: false },
  { name: "wifi", label: "Wi-Fi", description: "Connected to Home.", checked: true },
  { name: "bluetooth", label: "Bluetooth", description: "Managed by your organization.", checked: true, disabled: true },
]

export const NativeSwitchDemo = clientEntry(import.meta.url, function NativeSwitchDemo() {
  return () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem", width: "min(100%, 20rem)" }}>
      {settings.map((setting) => (
        <field.Context key={setting.name}>
          <div mix={field.root()} data-disabled={setting.disabled ? "" : undefined}>
            <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem", flex: 1 }}>
                <label mix={field.label()}>{setting.label}</label>
                <p mix={field.description()}>{setting.description}</p>
              </div>
              <switchControl.Context defaultValue={setting.checked}>
                {/* The switch is the input itself: its name and disabled state are its own attributes. */}
                <input mix={[field.control(), switchControl.root()]} name={setting.name} disabled={setting.disabled} />
              </switchControl.Context>
            </div>
          </div>
        </field.Context>
      ))}
    </div>
  )
})
