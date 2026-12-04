import { ComboboxDemo } from "../../demos/public/combobox/basic.tsx"
import { ComboboxMultiple } from "../../demos/public/combobox/multiple.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Basic",
      description:
        "Type to filter the cities. With `write`, `combobox.itemText()` lets core write each item's text with the typed part in `<mark>`, and a reader fills `combobox.empty()` while nothing matches. The value is the chosen item's, or null, and `combobox.formInput()` submits it.",
      component: ComboboxDemo,
      file: "combobox/basic.tsx",
    },
    {
      title: "Multiple with chips",
      description:
        "With `multiple`, each chosen person shows as a chip before the input. Backspace in the empty input highlights the last chip, and again removes it. Each chip is a `combobox.chip()` element with its `combobox.chipRemove()` button, inside `combobox.chips()` with the input, and a reader writes a `combobox.valueInput()` per chosen person.",
      component: ComboboxMultiple,
      file: "combobox/multiple.tsx",
    },
  ],
  composition: `<Combobox>
  <ComboboxLabel />
  <ComboboxInput />
  <ComboboxClear />
  <ComboboxTrigger />
  <ComboboxContent>
    <ComboboxList>
      <ComboboxItem value="…">
        <ComboboxItemIndicator />
        <ComboboxItemText />
      </ComboboxItem>
    </ComboboxList>
    <ComboboxEmpty />
  </ComboboxContent>
</Combobox>`,
  keyboard: [
    ["ArrowDown ArrowUp", "Opens the list, or moves the highlight between items."],
    ["Enter", "Chooses the highlighted item."],
    ["Escape", "Closes the list; pressed again, clears the input."],
    ["Backspace", "In an empty input with chips, highlights the last chip, then removes it."],
    ["ArrowLeft ArrowRight", "Moves between chips."],
  ],
})
