import { RadioMixins } from "../../demos/public/radio/mixins.tsx"
import { RadioDemo } from "../../demos/public/radio/basic.tsx"
import { RadioCards } from "../../demos/public/radio/cards.tsx"
import { NativeRadioDemo } from "../../demos/public/radio/native.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Basic",
      description:
        "A `field.Context` labels the group: `field.control()` goes before `radioGroup.group()` on the same element. The group has one Tab stop, the checked radio, and arrow keys move between radios and check them.",
      component: RadioDemo,
      file: "radio/basic.tsx",
    },
    {
      title: "Cards",
      description:
        "A label around each `radioGroup.root()` button makes the whole row choose it, and names the radio by everything in it: here, a plan's name, details and price. `radioGroup.Context` gets `value`, which `radioGroup.onValueChange()` updates, and a radio disabled through its `radioGroup.RootContext` is skipped by the arrow keys.",
      component: RadioCards,
      file: "radio/cards.tsx",
    },
    {
      title: "Shipping speed in a form",
      description:
        "Each radio's native `radioGroup.input({ value })` is what the form submits, before hydration too. `radioGroup.onValueChange()` reports each change with its reason and source.",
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
  native: {
    examples: [
      {
        title: "Basic",
        description:
          "A `<fieldset>` of radios that share a `name`: the browser checks one at a time and moves between them with the arrow keys. The legend names the group, so it needs no field.",
        component: NativeRadioDemo,
        file: "radio/native.tsx",
      },
    ],
    styles: "radio/native.css",
    composition: `<RadioGroup>
  <legend />
  <label>
    <input type="radio" />
  </label>
</RadioGroup>`,
    notes: "The radios are plain `<input type=\"radio\">` elements, not parts: the group reads its value from the one that is checked.",
  },
})
