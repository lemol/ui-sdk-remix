import { AutocompleteMixins } from "../../demos/public/autocomplete/mixins.tsx"
import { AutocompleteDemo } from "../../demos/public/autocomplete/basic.tsx"
import { AutocompleteInline } from "../../demos/public/autocomplete/inline.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Search box",
      description:
        "The text is the value: suggestions help, but any text goes. With submitOnSelect, picking a suggestion searches right away, as Enter does.",
      component: AutocompleteDemo,
      file: "autocomplete/basic.tsx",
    },
    {
      title: "Inline completion",
      description:
        "Given items as data, the autocomplete renders and filters them. With inlineComplete, typing fills in the rest of the first match, selected after the caret; ArrowRight accepts it.",
      component: AutocompleteInline,
      file: "autocomplete/inline.tsx",
    },
    {
      title: "The Remix way: mixins",
      description:
        "Grouped suggestions written as your own elements under `autocomplete.Context`, with `autocomplete.GroupContext`, `autocomplete.itemIcon()` and `autocomplete.itemText({ text, write: true })`. `autocomplete.onValueChange` follows the text as it's typed, and `onSubmit` takes the search.",
      component: AutocompleteMixins,
      file: "autocomplete/mixins.tsx",
    },
  ],
  composition: `<Autocomplete>
  <AutocompleteLabel />
  <AutocompleteInput />
  <AutocompleteClear />
  <AutocompleteContent>
    <AutocompleteList>
      <AutocompleteItem value="…">
        <AutocompleteItemText />
      </AutocompleteItem>
    </AutocompleteList>
    <AutocompleteEmpty />
  </AutocompleteContent>
</Autocomplete>`,
  keyboard: [
    ["ArrowDown ArrowUp", "Opens the suggestions, or moves the highlight between them."],
    ["Enter", "Fills in the highlighted suggestion, or submits the text."],
    ["ArrowRight End", "Accepts an inline completion."],
    ["Escape", "Closes the suggestions; pressed again, clears the text."],
  ],
})
