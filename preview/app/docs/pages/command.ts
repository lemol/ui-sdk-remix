import { CommandMixins } from "../../demos/public/command/mixins.tsx"
import { CommandDemo } from "../../demos/public/command/basic.tsx"
import { CommandDialog } from "../../demos/public/command/dialog.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Palette",
      description:
        "Typing filters the commands, keywords included. An item with a page opens a page of its own choices; Backspace in the empty field goes back. Shortcuts run their command from anywhere on the page.",
      component: CommandDemo,
      file: "command/basic.tsx",
    },
    {
      title: "In a dialog",
      description: "A Dialog around the Command makes a palette that opens from a button or a keyboard shortcut.",
      component: CommandDialog,
      file: "command/dialog.tsx",
    },
    {
      title: "The Remix way: mixins",
      description:
        "A command palette of your own elements under `command.Context`: each command in a `command.ItemContext`, and its shortcut in a `command.shortcut()` element, which writes the keys as this platform shows them. `command.onValueChange` follows the highlighted command, and `onAction` runs the chosen one.",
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
