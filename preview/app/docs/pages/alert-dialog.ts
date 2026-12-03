import { AlertDialogDemo } from "../../demos/public/alert-dialog/basic.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  styles: "alert-dialog/alert-dialog.css",
  examples: [{ title: "Basic", component: AlertDialogDemo, file: "alert-dialog/basic.tsx" }],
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
