import { RadioMixins } from "../../demos/public/radio/mixins.tsx"
import { RadioDemo } from "../../demos/public/radio/basic.tsx"
import { RadioCards } from "../../demos/public/radio/cards.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Basic",
      description: "The group has one Tab stop: the checked radio. Arrow keys move between radios and check them.",
      component: RadioDemo,
      file: "radio/basic.tsx",
    },
    {
      title: "Cards",
      description:
        "A label around each Radio makes the whole row choose it, and names the radio by everything in it: here, a plan's name, details and price. The value is controlled, and a disabled radio is skipped by the arrow keys.",
      component: RadioCards,
      file: "radio/cards.tsx",
    },
    {
      title: "The Remix way: mixins",
      description:
        "Each radio in a `radioGroup.RootContext` that gives its value to the button made the radio by `radioGroup.root()`, its `radioGroup.indicator()`, and the native `radioGroup.input({ value })` the form submits. `radioGroup.onValueChange()` reports each change with its reason and source.",
      component: RadioMixins,
      file: "radio/mixins.tsx",
    },
  ],
  composition: `<RadioGroup>
  <Radio value="…">
    <RadioIndicator />
  </Radio>
</RadioGroup>`,
  keyboard: [
    ["ArrowDown ArrowRight", "Checks the next radio."],
    ["ArrowUp ArrowLeft", "Checks the previous radio."],
    ["Space", "Checks the focused radio."],
    ["Tab", "Moves into the group, to the checked radio, and out of it."],
  ],
})
