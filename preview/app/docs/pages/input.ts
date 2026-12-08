import { InputDemo } from "../../demos/public/input/basic.tsx"
import { InputControlled } from "../../demos/public/input/controlled.tsx"
import { NativeInputDemo } from "../../demos/public/input/native.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "With a clear button",
      description: "The input is `input.root()` inside `inputGroup.group()`. The button made by `inputGroup.clear()` shows while the input has text, empties it, and puts focus back in it.",
      component: InputDemo,
      file: "input/basic.tsx",
    },
    {
      title: "Controlled",
      description:
        "Pass `value` to `input.Context` and change it from `input.onValueChange()` to control the text. Here it keeps lowercase letters, digits and dashes. The input is the field's control too: `field.control()` goes before `input.root()`.",
      component: InputControlled,
      file: "input/controlled.tsx",
    },
  ],
  composition: `<InputGroup>
  <Input />
  <InputClear />
</InputGroup>`,
  notes:
    "For an uncontrolled input, put `defaultValue` on the `<input>` itself: it's in the server HTML, and core reads it as it binds and writes the live value from then on. A `value` on the element would make Remix control it: control the text with `value` on `input.Context` instead, as in the second example.",
  native: {
    examples: [
      {
        title: "Basic",
        description:
          "A search `<input>`. The browser draws its clear button and empties it on Escape, so the frame around it holds only the icon.",
        component: NativeInputDemo,
        file: "input/native.tsx",
      },
    ],
    styles: "input/native.css",
    composition: `<Input />`,
    notes: "Firefox draws no clear button in a search input.",
  },
})
