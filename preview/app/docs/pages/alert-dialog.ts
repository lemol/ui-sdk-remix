import { AlertDialogMixins } from "../../demos/public/alert-dialog/mixins.tsx"
import { AlertDialogDemo } from "../../demos/public/alert-dialog/basic.tsx"
import { NativeAlertDialogDemo } from "../../demos/public/alert-dialog/native.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    { title: "Basic", component: AlertDialogDemo, file: "alert-dialog/basic.tsx" },
    {
      title: "Sign out other devices",
      description:
        "Each `alertDialog.close()` carries a `value`, and `alertDialog.onOpenChange()` on an ancestor reads it back as `event.details.returnValue` to report which answer closed it.",
      component: AlertDialogMixins,
      file: "alert-dialog/mixins.tsx",
    },
  ],
  composition: `<AlertDialog>
  <AlertDialogTrigger />
  <AlertDialogBackdrop />
  <AlertDialogContent>
    <AlertDialogTitle />
    <AlertDialogDescription />
    <AlertDialogClose />
    <AlertDialogClose action={…} />
  </AlertDialogContent>
</AlertDialog>`,
  keyboard: [
    ["Enter Space", "Opens the alert dialog from its trigger."],
    ["Tab Shift+Tab", "Moves focus between its buttons."],
    ["Escape", "Closes it, like Cancel. A press outside doesn't."],
  ],
  native: {
    examples: [
      {
        title: "Basic",
        description:
          "A `<dialog>` that closes on its buttons only. Each close button's `value` becomes the dialog's `returnValue`, which `onOpenChange` reads to know which one was pressed.",
        component: NativeAlertDialogDemo,
        file: "alert-dialog/native.tsx",
      },
    ],
    styles: "alert-dialog/native.css",
    composition: `<AlertDialog>
  <AlertDialogTrigger />
  <AlertDialogContent>
    <AlertDialogTitle />
    <AlertDialogDescription />
    <AlertDialogClose />
  </AlertDialogContent>
</AlertDialog>`,
    notes: "There's no Backdrop part: the backdrop is the dialog's own `::backdrop`, styled in CSS.",
  },
})
