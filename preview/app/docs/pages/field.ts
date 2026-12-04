import { FieldMixins } from "../../demos/public/field/mixins.tsx"
import { FieldDemo } from "../../demos/public/field/basic.tsx"
import { FieldSetDemo } from "../../demos/public/field/fieldset.tsx"
import { jsx } from "remix/component/jsx-runtime"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Validation",
      description:
        "The browser validates the email. Submit it empty, or with a wrong address: the matching FieldError shows, and the input is marked invalid and described by it.",
      component: FieldDemo,
      file: "field/basic.tsx",
    },
    {
      title: "Fieldset",
      description:
        "A FieldSet disables every field inside it, and FieldGroup lays out fields that belong together. Turn the switch off to edit the address.",
      component: FieldSetDemo,
      file: "field/fieldset.tsx",
    },
    {
      title: "The Remix way: mixins",
      description:
        "Your own label, input and messages made the field's parts by `field.label()`, `field.control()`, `field.description()` and `field.error({ match })`, linked and shown once a submit finds the input invalid. The input is also `input.root()`, as `<Input>` is inside a `<Field>`, and one error reads the browser's message through `field.read()`.",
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
  notes: jsx("p", {
    children:
      "Controls join the nearest Field through Remix context: Input, Textarea, Checkbox, Switch, Radio, Select and the other form controls take its id, name, disabled state, label and descriptions without being wired up by hand.",
  }),
})
