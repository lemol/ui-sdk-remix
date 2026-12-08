import { CheckboxDemo } from "../../demos/public/checkbox/basic.tsx"
import { CheckboxGroupDemo } from "../../demos/public/checkbox/group.tsx"
import { NativeCheckboxDemo } from "../../demos/public/checkbox/native.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Basic",
      description: "A button made the checkbox by `checkbox.root()`, after `field.control()` so it takes the field's label and description, and a native input made by `checkbox.input()` that a form submits, before hydration too. The indicator is empty: core's stylesheet draws the check mark.",
      component: CheckboxDemo,
      file: "checkbox/basic.tsx",
    },
    {
      title: "Group with a parent",
      description:
        "`checkboxGroup.Context` owns one list of values, and each checkbox joins it through its Context's `group`, the group's api read by a small reader component. The checkbox whose Context has `parent` checks or unchecks every value in `allValues`, and shows indeterminate while only some are checked. `checkboxGroup.onValueChange()` shows the selection.",
      component: CheckboxGroupDemo,
      file: "checkbox/group.tsx",
    },
  ],
  composition: `<CheckboxGroup>
  <Checkbox parent>
    <CheckboxIndicator />
  </Checkbox>
  <Checkbox value="…">
    <CheckboxIndicator />
  </Checkbox>
</CheckboxGroup>`,
  keyboard: [["Space", "Checks or unchecks the focused checkbox."]],
  native: {
    examples: [
      {
        title: "Basic",
        description:
          "The checkbox is an `<input type=\"checkbox\">`, in a native field for its label and description. Its `name` is the input's own attribute, and the form submits it with no script.",
        component: NativeCheckboxDemo,
        file: "checkbox/native.tsx",
      },
    ],
    styles: "checkbox/native.css",
    composition: `<Checkbox />`,
  },
})
