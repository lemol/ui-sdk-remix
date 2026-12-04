import { NumberInputMixins } from "../../demos/public/number-input/mixins.tsx"
import { NumberInputDemo } from "../../demos/public/number-input/basic.tsx"
import { NumberInputCurrency } from "../../demos/public/number-input/currency.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Basic",
      description: "Inside a Field, the control takes the field's label, name and description. The label is wrapped in a scrub area, so dragging it sideways changes the value.",
      component: NumberInputDemo,
      file: "number-input/basic.tsx",
    },
    {
      title: "Currency",
      description: "format takes Intl.NumberFormat options and locale the locale to format and parse in. The value stays a plain number.",
      component: NumberInputCurrency,
      file: "number-input/currency.tsx",
    },
    {
      title: "The Remix way: mixins",
      description:
        "A ticket stepper made by `numberInput.group()`, `numberInput.control()`, `numberInput.increment()` and `numberInput.decrement()`, with a label made a scrub area by `numberInput.scrubArea()`. `numberInput.onValueChange()` keeps the total, and the form submits the hidden input made by `numberInput.hiddenInput()`.",
      component: NumberInputMixins,
      file: "number-input/mixins.tsx",
    },
  ],
  composition: `<NumberInput>
  <NumberInputScrubArea>
    <NumberInputScrubAreaCursor />
  </NumberInputScrubArea>
  <NumberInputGroup>
    <NumberInputDecrement />
    <NumberInputControl />
    <NumberInputIncrement />
  </NumberInputGroup>
</NumberInput>`,
  keyboard: [
    ["ArrowUp ArrowDown", "Steps the value up or down by `step`."],
    ["Shift+ArrowUp Shift+ArrowDown", "Steps by `largeStep`."],
    ["Alt+ArrowUp Alt+ArrowDown", "Steps by `smallStep`."],
    ["PageUp PageDown", "Steps by `largeStep`."],
    ["Home End", "Sets the minimum or maximum, when there is one."],
    ["Enter", "Commits the typed text, formatting it."],
  ],
  notes: "`NumberInputScrubAreaCursor` renders on `document.body` while scrubbing, through the package's `Portal`, since Remix has no portals of its own.",
})
