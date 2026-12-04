import { DialogDemo } from "../../demos/public/dialog/basic.tsx"
import { DialogMixins } from "../../demos/public/dialog/mixins.tsx"
import { DialogScrollable } from "../../demos/public/dialog/scrollable.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    { title: "Basic", component: DialogDemo, file: "dialog/basic.tsx" },
    {
      title: "Scrollable content",
      description: "Long content scrolls inside the dialog, while the page behind it stays put.",
      component: DialogScrollable,
      file: "dialog/scrollable.tsx",
    },
    {
      title: "The Remix way: mixins",
      description:
        "The dialog's parts as mixins, with `dialog.onOpenChange()` listening on an ancestor. While the note has text, the listener calls `preventDefault()` on Escape and outside presses, which cancels the close.",
      component: DialogMixins,
      file: "dialog/mixins.tsx",
    },
  ],
  composition: `<Dialog>
  <DialogTrigger />
  <DialogBackdrop />
  <DialogContent>
    <DialogTitle />
    <DialogDescription />
    <DialogClose />
  </DialogContent>
</Dialog>`,
  keyboard: [
    ["Enter Space", "Opens the dialog from its trigger."],
    ["Tab Shift+Tab", "Moves focus within the dialog, which keeps it inside."],
    ["Escape", "Closes the dialog and returns focus to the trigger."],
  ],
})
