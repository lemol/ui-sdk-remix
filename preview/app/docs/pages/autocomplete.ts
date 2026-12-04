import { AutocompleteMixins } from "../../demos/public/autocomplete/mixins.tsx"
import { AutocompleteDemo } from "../../demos/public/autocomplete/basic.tsx"
import { AutocompleteInline } from "../../demos/public/autocomplete/inline.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Search box",
      description:
        "The text is the value: suggestions help, but any text goes. With `submitOnSelect`, picking a suggestion searches right away, as Enter does, and `autocomplete.Context`'s `onSubmit` hears it. Each suggestion is an `autocomplete.ItemContext` whose `autocomplete.itemText()` core writes with the typed part marked.",
      component: AutocompleteDemo,
      file: "autocomplete/basic.tsx",
    },
    {
      title: "Inline completion",
      description:
        "Given items as data, core filters them, and a reader writes the matching ones from the list's state. With `inlineComplete`, typing fills in the rest of the first match, selected after the caret; ArrowRight accepts it.",
      component: AutocompleteInline,
      file: "autocomplete/inline.tsx",
    },
    {
      title: "Grouped, with icons",
      description:
        "Recent searches and guides in `autocomplete.GroupContext`s, each suggestion with an `autocomplete.itemIcon()`; a group with no match hides. An `autocomplete.onValueChange` listener follows the text as it's typed.",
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
