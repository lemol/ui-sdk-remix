import { InputMixins } from "../../demos/public/input/mixins.tsx"
import { jsx } from "remix/component/jsx-runtime"
import { InputDemo } from "../../demos/public/input/basic.tsx"
import { InputControlled } from "../../demos/public/input/controlled.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "With a clear button",
      description: "InputClear shows while the input has text, empties it, and puts focus back in it.",
      component: InputDemo,
      file: "input/basic.tsx",
    },
    {
      title: "Controlled",
      description:
        "Pass value and change it from onValueChange to control the text. Here it keeps lowercase letters, digits and dashes.",
      component: InputControlled,
      file: "input/controlled.tsx",
    },
    {
      title: "The Remix way: mixins",
      description:
        "An input made by `input.root()` inside a group made by `inputGroup.group()`, whose `inputGroup.clear()` button shows while there's text. `input.onValueChange()` reports each change and its reason.",
      component: InputMixins,
      file: "input/mixins.tsx",
    },
  ],
  composition: `<InputGroup>
  <Input />
  <InputClear />
</InputGroup>`,
  notes: jsx("p", {
    children:
      "Uncontrolled inputs render their defaultValue as Remix's defaultValue: core writes the live value itself, and a value prop would make Remix control the field. Pass value yourself only to control it, as in the second example.",
  }),
})
