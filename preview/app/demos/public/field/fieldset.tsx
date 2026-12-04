import { clientEntry, type Handle } from "remix/component"
import { Field, FieldDescription, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "ui-sdk-remix/field"
import { Input } from "ui-sdk-remix/input"
import { Switch, SwitchThumb } from "ui-sdk-remix/switch"

export const FieldSetDemo = clientEntry(import.meta.url, function FieldSetDemo(handle: Handle) {
  let sameAsBilling = true
  return () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem", width: "min(100%, 20rem)" }}>
      <Field>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <Switch
            checked={sameAsBilling}
            onCheckedChange={(checked) => {
              sameAsBilling = checked
              handle.update()
            }}
          >
            <SwitchThumb />
          </Switch>
          <FieldLabel>Ship to my billing address</FieldLabel>
        </div>
      </Field>
      <FieldSet disabled={sameAsBilling}>
        <FieldLegend>Shipping address</FieldLegend>
        <FieldGroup>
          <Field name="first-name">
            <FieldLabel>First name</FieldLabel>
            <Input autocomplete="given-name" />
          </Field>
          <Field name="last-name">
            <FieldLabel>Last name</FieldLabel>
            <Input autocomplete="family-name" />
          </Field>
          <Field name="street">
            <FieldLabel>Street</FieldLabel>
            <Input autocomplete="street-address" />
            <FieldDescription>Include an apartment or unit number.</FieldDescription>
          </Field>
        </FieldGroup>
      </FieldSet>
    </div>
  )
})
