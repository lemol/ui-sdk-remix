import { SelectDemo } from "../../demos/public/select/basic.tsx"
import { SelectMixins } from "../../demos/public/select/mixins.tsx"
import { SelectMultiple } from "../../demos/public/select/multiple.tsx"
import { NativeSelectDemo } from "../../demos/public/select/native.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Basic",
      description:
        "A select of roles, controlled through `select.Context`'s `value` and `onValueChange`. Each role is a `select.ItemContext` that its text and indicator read; a disabled one stays in the list but can't be chosen. With `text`, `select.value()` writes the chosen label into the trigger, and `select.formInput()` submits the role.",
      component: SelectDemo,
      file: "select/basic.tsx",
    },
    {
      title: "Multiple, in groups",
      description:
        "Items as data, mapped to `select.GroupContext`s and their items. With `multiple`, the value is a list, `maxLabels` shortens the trigger's text, and a reader writes a `select.valueInput()` per chosen value.",
      component: SelectMultiple,
      file: "select/multiple.tsx",
    },
    {
      title: "Uncontrolled, with a change event",
      description:
        "Left to its `defaultValue`, the select is heard through a `select.onValueChange` listener on an element around it. A reader component reads the value's state to write the trigger's text.",
      component: SelectMixins,
      file: "select/mixins.tsx",
    },
  ],
  composition: `<Select>
  <SelectLabel />
  <SelectTrigger>
    <SelectValue />
  </SelectTrigger>
  <SelectContent>
    <SelectGroup>
      <SelectGroupLabel />
      <SelectItem value="…">
        <SelectItemText />
        <SelectItemIndicator />
      </SelectItem>
    </SelectGroup>
  </SelectContent>
</Select>`,
  keyboard: [
    ["Enter Space ArrowDown", "Opens the list, on the trigger."],
    ["ArrowDown ArrowUp", "Moves the highlight between items."],
    ["Home End", "Highlights the first or last item."],
    ["Enter Space", "Chooses the highlighted item."],
    ["A–Z", "Highlights the next item starting with the typed text."],
    ["Escape", "Closes the list and returns focus to the trigger."],
  ],
  native: {
    examples: [
      {
        title: "Basic",
        description:
          "A `<select>` the stylesheet opts into `appearance: base-select`, so its button, its picker and its options are drawn in CSS, and an option holds a name and a hint. The browser opens it, moves through it and submits it.",
        component: NativeSelectDemo,
        file: "select/native.tsx",
      },
    ],
    styles: "select/native.css",
    composition: `<Select>
  <button>
    <selectedcontent />
  </button>
  <option />
</Select>`,
    notes: [
      "The options are plain `<option>` elements, not parts, and the picker is the browser's: there's no Content, List or Item part to listen on.",
      "A browser without `appearance: base-select`, like Firefox, shows its own picker with each option's text.",
    ],
  },
})
