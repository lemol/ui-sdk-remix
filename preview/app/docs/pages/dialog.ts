import { DialogDemo } from "../../demos/public/dialog/basic.tsx"
import { DialogMixins } from "../../demos/public/dialog/mixins.tsx"
import { DialogScrollable } from "../../demos/public/dialog/scrollable.tsx"
import { NativeDialogDemo } from "../../demos/public/dialog/native.tsx"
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
      title: "Unsaved changes",
      description:
        "`dialog.onOpenChange()` listens on an ancestor. While the note has text, it calls `preventDefault()` on Escape and outside presses, which cancels the close.",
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
  native: {
    examples: [
      {
        title: "Basic",
        description:
          "A `<dialog>` its trigger opens through `commandfor`, before the page hydrates too. The browser makes it modal, keeps the focus inside, closes it on Escape and returns the focus. The form has `method=\"dialog\"`, so a valid submit closes it.",
        component: NativeDialogDemo,
        file: "dialog/native.tsx",
      },
    ],
    styles: "dialog/native.css",
    composition: `<Dialog>
  <DialogTrigger />
  <DialogContent>
    <DialogTitle />
    <DialogDescription />
    <DialogClose />
  </DialogContent>
</Dialog>`,
    notes: "There's no Backdrop part: the backdrop is the dialog's own `::backdrop`, styled in CSS.",
  },
})
