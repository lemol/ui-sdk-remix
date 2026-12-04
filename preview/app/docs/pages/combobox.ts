import { ComboboxMixins } from "../../demos/public/combobox/mixins.tsx"
import { ComboboxDemo } from "../../demos/public/combobox/basic.tsx"
import { ComboboxMultiple } from "../../demos/public/combobox/multiple.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Basic",
      description: "Type to filter the cities; the typed text is marked in each match. The value is the chosen item's, or null.",
      component: ComboboxDemo,
      file: "combobox/basic.tsx",
    },
    {
      title: "Multiple with chips",
      description:
        "With multiple, each chosen person shows as a chip before the input. Backspace in the empty input highlights the last chip, and again removes it.",
      component: ComboboxMultiple,
      file: "combobox/multiple.tsx",
    },
    {
      title: "The Remix way: mixins",
      description:
        "Your own input, buttons and items under `combobox.Context`. `combobox.itemText({ text, write: true })` lets core mark what matches the query, `combobox.empty()` shows while nothing does, and `combobox.onQueryChange` and `combobox.onValueChange` report the query and the value.",
      component: ComboboxMixins,
      file: "combobox/mixins.tsx",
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
