import { clientEntry, on, type Handle } from "remix/component"
import { Field, FieldDescription, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "ui-sdk-remix/field"
import { Input } from "ui-sdk-remix/input"
import { Switch, SwitchThumb } from "ui-sdk-remix/switch"

export const FieldSetDemo = clientEntry(import.meta.url, function FieldSetDemo(handle: Handle) {
  let sameAsBilling = true
  return () => (
    <div class="field-form">
      <Field class="field field-inline">
        <Switch
          class="field-switch"
          checked={sameAsBilling}
          onCheckedChange={(checked) => {
            sameAsBilling = checked
            handle.update()
          }}
        >
          <SwitchThumb class="field-switch-thumb" />
        </Switch>
        <FieldLabel class="field-label">Ship to my billing address</FieldLabel>
      </Field>
      <FieldSet class="field-set" disabled={sameAsBilling}>
        <FieldLegend class="field-legend">Shipping address</FieldLegend>
        <FieldGroup class="field-row">
          <Field name="first-name" class="field">
            <FieldLabel class="field-label">First name</FieldLabel>
            <Input class="field-input" autocomplete="given-name" />
          </Field>
          <Field name="last-name" class="field">
            <FieldLabel class="field-label">Last name</FieldLabel>
            <Input class="field-input" autocomplete="family-name" />
          </Field>
        </FieldGroup>
        <Field name="street" class="field">
          <FieldLabel class="field-label">Street</FieldLabel>
          <Input class="field-input" autocomplete="street-address" />
          <FieldDescription class="field-description">Include an apartment or unit number.</FieldDescription>
        </Field>
      </FieldSet>
    </div>
  )
})
