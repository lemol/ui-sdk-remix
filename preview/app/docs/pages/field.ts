import { FieldMixins } from "../../demos/public/field/mixins.tsx"
import { FieldDemo } from "../../demos/public/field/basic.tsx"
import { FieldSetDemo } from "../../demos/public/field/fieldset.tsx"
import { NativeFieldDemo } from "../../demos/public/field/native.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Validation",
      description:
        "Your own label, input and messages, made the field's parts by `field.label()`, `field.control()`, `field.description()` and `field.error({ match })`. The input is `input.root()` too, after `field.control()`. The browser validates the email: submit it empty, or with a wrong address, and the matching error shows, and the input is marked invalid and described by it.",
      component: FieldDemo,
      file: "field/basic.tsx",
    },
    {
      title: "Fieldset",
      description:
        "A fieldset made by `fieldSet.set()` disables every field inside it, and `fieldGroup.group()` lays out fields that belong together. The switch is a field's control too, `field.control()` before `switchControl.root()`, and its `switchControl.onCheckedChange()` sets the fieldset's `disabled`. Turn it off to edit the address.",
      component: FieldSetDemo,
      file: "field/fieldset.tsx",
    },
    {
      title: "A pattern and the browser's message",
      description:
        "The handle must match a `pattern`: its own error shows for `patternMismatch`, and an error for a missing value shows the browser's own message, read through `field.read()` in a small reader component.",
      component: FieldMixins,
      file: "field/mixins.tsx",
    },
  ],
  composition: `<FieldSet>
  <FieldLegend />
  <FieldGroup>
    <Field name="…">
      <FieldLabel />
      <Input />            {/* or any control, or <FieldControl /> */}
      <FieldDescription />
      <FieldError match="valueMissing" />
    </Field>
  </FieldGroup>
</FieldSet>`,
  notes:
    "A control joins a field when its element is the field's control: put `field.control()` in its `mix` before the control's own mixin, like `[field.control(), input.root()]` or `[field.control(), checkbox.root()]`. It takes the field's id, label and descriptions. Give the control's own Context its `name`. Give each of several errors or descriptions in one field its own `value`.",
  native: {
    examples: [
      {
        title: "Basic",
        description:
          "The browser validates the control from `required` and `type`, and decides when to say so, with `:user-invalid`: after the user changed the field or tried to submit. The Error part, left empty, shows the browser's own message.",
        component: NativeFieldDemo,
        file: "field/native.tsx",
      },
    ],
    styles: "field/native.css",
    composition: `<Field>
  <FieldLabel />
  <FieldControl />
  <FieldDescription />
  <FieldError />
</Field>`,
    notes: "One control per field, and the browser's rules only: for a rule of your own, call the control's `setCustomValidity()`.",
  },
})
