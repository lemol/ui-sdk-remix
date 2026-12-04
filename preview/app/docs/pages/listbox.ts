import { ListboxMixins } from "../../demos/public/listbox/mixins.tsx"
import { ListboxDemo } from "../../demos/public/listbox/basic.tsx"
import { ListboxMultiple } from "../../demos/public/listbox/multiple.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Basic",
      description: "One plan at a time, always in view. The listbox is one Tab stop; the arrow keys move between plans and choose one.",
      component: ListboxDemo,
      file: "listbox/basic.tsx",
    },
    {
      title: "Multiple, in groups",
      description: "With multiple, a press toggles an item. Shift with an arrow key, or a Shift-click, chooses a range.",
      component: ListboxMultiple,
      file: "listbox/multiple.tsx",
    },
    {
      title: "The Remix way: mixins",
      description:
        "Your own elements under `listbox.Context`, grouped with `listbox.GroupContext` that each group label reads, items in `listbox.ItemContext`. `listbox.onValueChange` reports the value and the reason, and `listbox.formInput()` submits it.",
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
