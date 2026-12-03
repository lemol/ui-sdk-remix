import { LabelDemo } from "../../demos/public/label/basic.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  styles: "label/label.css",
  examples: [
    {
      title: "Basic",
      description:
        "A Label names the control its for points at, through aria-labelledby, and a press on it focuses or presses the control: here a native input and a Switch. Inside a Field, use FieldLabel instead.",
      component: LabelDemo,
      file: "label/basic.tsx",
    },
  ],
  composition: `<Label for="control-id" />
<input id="control-id" />`,
})
