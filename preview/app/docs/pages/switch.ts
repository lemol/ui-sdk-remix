import { SwitchDemo } from "../../demos/public/switch/basic.tsx"
import { SwitchForm } from "../../demos/public/switch/form.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  styles: "switch/switch.css",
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
  ],
  composition: `<Switch>
  <SwitchThumb />
</Switch>`,
  keyboard: [
    ["Space", "Turns the focused switch on or off."],
    ["Enter", "Turns the focused switch on or off."],
  ],
})
