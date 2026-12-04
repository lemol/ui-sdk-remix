import { ListboxMixins } from "../../demos/public/listbox/mixins.tsx"
import { ListboxDemo } from "../../demos/public/listbox/basic.tsx"
import { ListboxMultiple } from "../../demos/public/listbox/multiple.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Basic",
      description:
        "One plan at a time, always in view, controlled through `listbox.Context`'s `value` and `onValueChange`. Each plan is a `listbox.ItemContext` around your own markup. The listbox is one Tab stop; the arrow keys move between plans and choose one, and `listbox.formInput()` submits the plan.",
      component: ListboxDemo,
      file: "listbox/basic.tsx",
    },
    {
      title: "Multiple, in groups",
      description:
        "With `multiple`, a press toggles an item. Shift with an arrow key, or a Shift-click, chooses a range. Groups are `listbox.GroupContext`s, and a reader writes a `listbox.valueInput()` per chosen value for the form.",
      component: ListboxMultiple,
      file: "listbox/multiple.tsx",
    },
    {
      title: "Sort order, with icons",
      description:
        "Groups apart by a `listbox.separator()`, each item with a `listbox.itemIcon()`. A `listbox.onValueChange` listener reports the value and the reason it changed.",
      component: ListboxMixins,
      file: "listbox/mixins.tsx",
    },
  ],
  composition: `<Listbox>
  <ListboxGroup>
    <ListboxGroupLabel />
    <ListboxItem value="…">
      <ListboxItemIndicator />
    </ListboxItem>
  </ListboxGroup>
</Listbox>`,
  keyboard: [
    ["ArrowDown ArrowUp", "Moves to the next or previous item, choosing it when only one may be chosen."],
    ["Home End", "Moves to the first or last item."],
    ["Space", "Toggles the focused item, with multiple."],
    ["Shift+ArrowDown Shift+ArrowUp", "Extends the selection, with multiple."],
    ["Ctrl+A", "Chooses every item, with multiple."],
    ["A–Z", "Moves to the next item starting with the typed text."],
  ],
})
