import { ButtonMixins } from "../../demos/public/button/mixins.tsx"
import { ButtonDemo } from "../../demos/public/button/basic.tsx"
import { ButtonVariants } from "../../demos/public/button/variants.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Pending action",
      description: "action returns a Promise, so the button is busy until it settles: it sets aria-busy and data-pending, and ignores presses.",
      component: ButtonDemo,
      file: "button/basic.tsx",
    },
    {
      title: "Variants and disabled",
      description:
        "Styling is yours: here a data-variant attribute picks the look. With focusableWhenDisabled, a disabled button stays in the Tab order, so its title can still explain why.",
      component: ButtonVariants,
      file: "button/variants.tsx",
    },
    {
      title: "The Remix way: mixins",
      description:
        "`button.root()` on your own `button`, with the `action` given to `button.Context`. Readers made with `button.read()` show its pending and error state, and `[data-pending]` styles it while the action runs.",
      component: ButtonMixins,
      file: "button/mixins.tsx",
    },
  ],
  composition: `<Button action={…}>Save</Button>`,
  keyboard: [["Enter Space", "Runs the action."]],
  notes: [
    "`Button` takes `action(event, details)`, the core option, in place of React's `onClick`.",
    "To listen to clicks yourself, add `on(\"click\", …)` to `mix`: it runs before the button's own handler, and `preventDefault()` skips the action.",
  ],
})
