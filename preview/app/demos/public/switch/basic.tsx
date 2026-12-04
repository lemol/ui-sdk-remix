import { clientEntry } from "remix/component"
import { field } from "ui-sdk-remix/field"
import { switchControl } from "ui-sdk-remix/switch"

const settings = [
  { name: "airplane", label: "Airplane mode", description: "Turns off every wireless connection.", checked: false },
  { name: "wifi", label: "Wi-Fi", description: "Connected to Home.", checked: true },
  { name: "bluetooth", label: "Bluetooth", description: "Managed by your organization.", checked: true, disabled: true },
]

export const SwitchDemo = clientEntry(import.meta.url, function SwitchDemo() {
  return () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem", width: "min(100%, 20rem)" }}>
      {settings.map((setting) => (
        <field.Context key={setting.name} name={setting.name} disabled={setting.disabled}>
          <div mix={field.root()}>
            <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem", flex: 1 }}>
                <label mix={field.label()}>{setting.label}</label>
                <p mix={field.description({ value: "hint" })}>{setting.description}</p>
              </div>
              <switchControl.Context name={setting.name} disabled={setting.disabled} defaultChecked={setting.checked}>
                {/* The field's control mixin goes first: the switch takes the field's id, label and description. */}
                <button mix={[field.control(), switchControl.root()]}>
                  <span mix={switchControl.thumb()} />
                </button>
                <input mix={switchControl.input()} />
              </switchControl.Context>
            </div>
          </div>
        </field.Context>
      ))}
    </div>
  )
})
