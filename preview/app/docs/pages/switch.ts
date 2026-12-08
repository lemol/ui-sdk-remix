import { SwitchMixins } from "../../demos/public/switch/mixins.tsx"
import { SwitchDemo } from "../../demos/public/switch/basic.tsx"
import { SwitchForm } from "../../demos/public/switch/form.tsx"
import { NativeSwitchDemo } from "../../demos/public/switch/native.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Settings",
      description: "Each switch is in a `field.Context`: `field.control()` goes before `switchControl.root()`, so the switch takes the field's label and description. Its name and disabled state go on `switchControl.Context`.",
      component: SwitchDemo,
      file: "switch/basic.tsx",
    },
    {
      title: "In a form",
      description:
        "The native checkbox `switchControl.input()` makes carries each switch's value, so the form submits it, even before the page hydrates. An unchecked switch submits nothing. The Save button is `button.root()`, with its `type` on `button.Context`.",
      component: SwitchForm,
      file: "switch/form.tsx",
    },
    {
      title: "Do not disturb",
      description:
        "`switchControl.onCheckedChange()` hears each change, with its reason and source, and the page answers it. The namespace is `switchControl`, since `switch` is a reserved word.",
      component: SwitchMixins,
      file: "switch/mixins.tsx",
    },
  ],
  composition: `<Switch>
  <SwitchThumb />
</Switch>`,
  keyboard: [
    ["Space", "Turns the focused switch on or off."],
    ["Enter", "Turns the focused switch on or off."],
  ],
  native: {
    examples: [
      {
        title: "Basic",
        description:
          "Each switch is an `<input type=\"checkbox\" role=\"switch\">`, in a native field for its label and description. Its `name` and `disabled` are the input's own attributes.",
        component: NativeSwitchDemo,
        file: "switch/native.tsx",
      },
    ],
    styles: "switch/native.css",
    composition: `<Switch />`,
  },
})
