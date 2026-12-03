import { SelectDemo } from "../../demos/public/select/basic.tsx"
import { SelectMultiple } from "../../demos/public/select/multiple.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  styles: "select/select.css",
  examples: [
    {
      title: "Basic",
      description: "A controlled select of roles. A disabled item stays in the list but can't be chosen.",
      component: SelectDemo,
      file: "select/basic.tsx",
    },
    {
      title: "Multiple, from data",
      description:
        "Given items as data, the select renders its own list, groups included. With multiple, the value is a list, and maxLabels shortens the trigger's text.",
      component: SelectMultiple,
      file: "select/multiple.tsx",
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
})
