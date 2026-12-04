import { LabelMixins } from "../../demos/public/label/mixins.tsx"
import { LabelDemo } from "../../demos/public/label/basic.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Basic",
      description:
        "A Label names the control its for points at, through aria-labelledby, and a press on it focuses or presses the control: here a native input and a Switch. Inside a Field, use FieldLabel instead.",
      component: LabelDemo,
      file: "label/basic.tsx",
    },
    {
      title: "The Remix way: mixins",
      description:
        "A native label made by `label.root()` for a hand-written switch: pressing it toggles the switch, and a double click doesn't select its text.",
      component: LabelMixins,
      file: "label/mixins.tsx",
    },
  ],
  composition: `<Label for="control-id" />
<input id="control-id" />`,
})
