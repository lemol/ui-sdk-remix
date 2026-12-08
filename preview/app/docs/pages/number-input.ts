import { NumberInputMixins } from "../../demos/public/number-input/mixins.tsx"
import { NumberInputDemo } from "../../demos/public/number-input/basic.tsx"
import { NumberInputCurrency } from "../../demos/public/number-input/currency.tsx"
import { NativeNumberInputDemo } from "../../demos/public/number-input/native.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Basic",
      description: "The control is the field's too, `field.control()` before `numberInput.control()`, so it takes the field's label and description. The label is inside the scrub area made by `numberInput.scrubArea()`, so dragging it sideways changes the value. A form submits the hidden input made by `numberInput.hiddenInput()`.",
      component: NumberInputDemo,
      file: "number-input/basic.tsx",
    },
    {
      title: "Currency",
      description: "`format` takes `Intl.NumberFormat` options and `locale` the locale to format and parse in. The value stays a plain number: `numberInput.onValueChange()` shows it.",
      component: NumberInputCurrency,
      file: "number-input/currency.tsx",
    },
    {
      title: "Ticket order",
      description:
        "A native label made the scrub area itself. `numberInput.onValueChange()` keeps the total, and the form submits the count through the hidden input.",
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
  notes: "Write the hidden input yourself, `<input mix={numberInput.hiddenInput()} />`: it carries the `name` and the plain number a form submits.",
  native: {
    examples: [
      {
        title: "Basic",
        description:
          "An `<input type=\"number\">` with `min` and `max`: the browser keeps the value a number and steps it with the arrow keys. The value is a number, or `null` when empty. The two buttons are the page's, and call the input's `stepDown()` and `stepUp()`.",
        component: NativeNumberInputDemo,
        file: "number-input/native.tsx",
      },
    ],
    styles: "number-input/native.css",
    composition: `<NumberInput />`,
    notes: "One part only: there are no Increment, Decrement or ScrubArea parts, and no formatting of the number as it's shown.",
  },
})
