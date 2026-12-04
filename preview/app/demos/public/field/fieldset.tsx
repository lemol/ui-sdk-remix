import { clientEntry, type Handle } from "remix/component"
import { field, fieldGroup, fieldSet } from "ui-sdk-remix/field"
import { input } from "ui-sdk-remix/input"
import { switchControl } from "ui-sdk-remix/switch"

const address = [
  { name: "first-name", label: "First name", autocomplete: "given-name" },
  { name: "last-name", label: "Last name", autocomplete: "family-name" },
  { name: "street", label: "Street", autocomplete: "street-address", description: "Include an apartment or unit number." },
]

export const FieldSetDemo = clientEntry(import.meta.url, function FieldSetDemo(handle: Handle) {
  let sameAsBilling = true
  return () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem", width: "min(100%, 20rem)" }}>
      <field.Context>
        <div mix={field.root()}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <switchControl.Context checked={sameAsBilling}>
              <button
                mix={[
                  field.control(),
                  switchControl.root(),
                  switchControl.onCheckedChange((event) => {
                    sameAsBilling = event.value
                    handle.update()
                  }),
                ]}
              >
                <span mix={switchControl.thumb()} />
              </button>
              <input mix={switchControl.input()} />
            </switchControl.Context>
            <label mix={field.label()}>Ship to my billing address</label>
          </div>
        </div>
      </field.Context>
      <fieldSet.Context disabled={sameAsBilling}>
        <fieldset mix={fieldSet.set()}>
          <legend mix={fieldSet.legend()}>Shipping address</legend>
          <fieldGroup.Context>
            <div mix={fieldGroup.group()}>
              {address.map((entry) => (
                <field.Context key={entry.name} name={entry.name}>
                  <div mix={field.root()}>
                    <label mix={field.label()}>{entry.label}</label>
                    <input.Context>
                      <input name={entry.name} autocomplete={entry.autocomplete} mix={[field.control(), input.root()]} />
                    </input.Context>
                    {entry.description && <p mix={field.description()}>{entry.description}</p>}
                  </div>
                </field.Context>
              ))}
            </div>
          </fieldGroup.Context>
        </fieldset>
      </fieldSet.Context>
    </div>
  )
})
