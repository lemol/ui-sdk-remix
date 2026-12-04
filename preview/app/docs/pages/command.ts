import { CommandMixins } from "../../demos/public/command/mixins.tsx"
import { CommandDemo } from "../../demos/public/command/basic.tsx"
import { CommandDialog } from "../../demos/public/command/dialog.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Palette",
      description:
        "Typing filters the commands, keywords included. Each page is a `command.PageContext` around a `command.page()` element; an item with a `page` opens it, and Backspace in the empty field goes back. A `shortcut` on a `command.ItemContext` runs its command from anywhere on the page, and an empty `command.shortcut()` element shows its keys.",
      component: CommandDemo,
      file: "command/basic.tsx",
    },
    {
      title: "In a dialog",
      description:
        "`dialog.Context` around `command.Context` makes a palette that opens from a button or a keyboard shortcut, `dialog.trigger({ shortcut })`. The palette stays in the page while closed, so its controlled query starts over as the dialog opens.",
      component: CommandDialog,
      file: "command/dialog.tsx",
    },
    {
      title: "Matches marked, highlight heard",
      description:
        "With `write`, `command.itemText()` lets core mark the typed letters in each command. A `command.onValueChange` listener follows the highlighted command, and `onAction` runs the chosen one.",
      component: CommandMixins,
      file: "command/mixins.tsx",
    },
  ],
  composition: `<Command>
  <CommandInput />
  <CommandList>
    <CommandPage>
      <CommandGroup>
        <CommandGroupLabel />
        <CommandItem value="…">
          <CommandItemIcon />
          <CommandShortcut />
        </CommandItem>
      </CommandGroup>
      <CommandSeparator />
    </CommandPage>
    <CommandPage value="…" />
    <CommandEmpty />
  </CommandList>
</Command>`,
  keyboard: [
    ["ArrowDown ArrowUp", "Moves the highlight between commands."],
    ["Home End", "Highlights the first or last command."],
    ["Enter", "Runs the highlighted command, or opens its page."],
    ["Backspace", "In an empty field, goes back to the previous page."],
  ],
})
