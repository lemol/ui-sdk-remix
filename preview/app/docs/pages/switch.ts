import { SwitchMixins } from "../../demos/public/switch/mixins.tsx"
import { SwitchDemo } from "../../demos/public/switch/basic.tsx"
import { SwitchForm } from "../../demos/public/switch/form.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Settings",
      description: "Each switch takes its Field's label, description, name and disabled state.",
      component: SwitchDemo,
      file: "switch/basic.tsx",
    },
    {
      title: "In a form",
      description:
        "A hidden native checkbox carries each switch's value, so the form submits it, even before the page hydrates. An unchecked switch submits nothing.",
      component: SwitchForm,
      file: "switch/form.tsx",
    },
    {
      title: "The Remix way: mixins",
      description:
        "A button made the switch by `switchControl.root()`, its `switchControl.thumb()`, and a native `switchControl.input()` a form submits. `switchControl.onCheckedChange()` hears each change. The namespace is `switchControl`, since `switch` is a reserved word.",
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
})
