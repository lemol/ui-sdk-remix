import { LabelDemo } from "../../demos/public/label/basic.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Basic",
      description:
        "A label made by `label.root()` names the control its `for` points at, through `aria-labelledby`, and a press on it focuses or presses the control: here a native input and a switch made with `switchControl` mixins. A double click doesn't select its text. Inside a field, use `field.label()` instead.",
      component: LabelDemo,
      file: "label/basic.tsx",
    },
  ],
  composition: `<Label for="control-id" />
<input id="control-id" />`,
})
