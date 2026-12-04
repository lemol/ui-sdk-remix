import { CheckboxMixins } from "../../demos/public/checkbox/mixins.tsx"
import { CheckboxDemo } from "../../demos/public/checkbox/basic.tsx"
import { CheckboxGroupDemo } from "../../demos/public/checkbox/group.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Basic",
      description: "Inside a Field, the checkbox takes the field's name, label and description.",
      component: CheckboxDemo,
      file: "checkbox/basic.tsx",
    },
    {
      title: "Group with a parent",
      description:
        "A CheckboxGroup shares one value between its checkboxes. The parent checks or unchecks them all, and shows indeterminate while only some are checked.",
      component: CheckboxGroupDemo,
      file: "checkbox/group.tsx",
    },
    {
      title: "The Remix way: mixins",
      description:
        "A button made the checkbox by `checkbox.root()`, and a native input made by `checkbox.input()` that the form submits, before hydration too. `checkbox.onCheckedChange()` hears each change.",
      component: CheckboxMixins,
      file: "checkbox/mixins.tsx",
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
})
