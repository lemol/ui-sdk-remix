import { AlertDialogMixins } from "../../demos/public/alert-dialog/mixins.tsx"
import { AlertDialogDemo } from "../../demos/public/alert-dialog/basic.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    { title: "Basic", component: AlertDialogDemo, file: "alert-dialog/basic.tsx" },
    {
      title: "The Remix way: mixins",
      description:
        "The alert dialog's parts as mixins. Each `alertDialog.close()` carries a `value`, and `alertDialog.onOpenChange()` on an ancestor reads it back as `event.details.returnValue` to report the answer.",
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
})
