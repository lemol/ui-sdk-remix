import { ButtonMixins } from "../../demos/public/button/mixins.tsx"
import { ButtonDemo } from "../../demos/public/button/basic.tsx"
import { ButtonVariants } from "../../demos/public/button/variants.tsx"
import { NativeButtonDemo } from "../../demos/public/button/native.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Pending action",
      description: "The `action` given to `button.Context` returns a Promise, so the button is busy until it settles: `button.root()` sets `aria-busy` and `data-pending`, and ignores presses. The label is a reader that reads `pending` with `button.read()`.",
      component: ButtonDemo,
      file: "button/basic.tsx",
    },
    {
      title: "Variants and disabled",
      description:
        "Each button has its own `button.Context`. Styling is yours: here a `data-variant` attribute picks the look. With `disabled` and `focusableWhenDisabled` on its Context, a disabled button stays in the Tab order, so its title can still explain why.",
      component: ButtonVariants,
      file: "button/variants.tsx",
    },
    {
      title: "Retry after an error",
      description:
        "When the `action` throws, the error is the button's state until the next press. Readers made with `button.read()` show it, and `[data-pending]` styles the button while the action runs.",
      component: ButtonMixins,
      file: "button/mixins.tsx",
    },
  ],
  composition: `<Button action={…}>Save</Button>`,
  keyboard: [["Enter Space", "Runs the action."]],
  notes: [
    "`button.Context` takes `action(event, details)`, the core option. Return a Promise and the button stays pending until it settles.",
    "To listen to clicks yourself, put `on(\"click\", …)` before `button.root()` in `mix`: it runs before the button's own handler, and `preventDefault()` skips the action.",
  ],
  native: {
    examples: [
      {
        title: "Basic",
        description:
          "A `<button>` with an `action`: while its Promise is pending the button is busy and ignores presses. It takes core's look from `[data-slot=\"button\"]` as it is.",
        component: NativeButtonDemo,
        file: "button/native.tsx",
      },
    ],
    composition: `<Button />`,
  },
})
