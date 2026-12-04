import { ToastMixins } from "../../demos/public/toast/mixins.tsx"
import { ToastDemo } from "../../demos/public/toast/basic.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Basic",
      description:
        "A toaster made with `createToaster()` shows its toasts in a `toastRegion.Context`, where a reader writes each one from `toastRegion.read(handle).slotState(\"region\").toasts`.",
      component: ToastDemo,
      file: "toast/basic.tsx",
    },
    {
      title: "Undoable archive",
      description:
        "Archiving a conversation shows a toast whose Undo puts it back, and each toast has its own `toastRegion.close()` button.",
      component: ToastMixins,
      file: "toast/mixins.tsx",
    },
  ],
  composition: `const toaster = createToaster()

<ToastRegion toaster={toaster}>
  {() => (
    <Toast>
      <ToastTitle />
      <ToastDescription />
      <ToastAction />
      <ToastClose />
    </Toast>
  )}
</ToastRegion>`,
  keyboard: [
    ["F6", "Moves focus to the notifications region."],
    ["Tab", "Moves between the toasts' buttons."],
    ["Escape", "Dismisses the focused toast."],
  ],
  notes:
    "Toasts are data, not markup you write ahead: call `toaster(…)` from an event handler, and the region's reader renders each one, in a `toastRegion.RootContext` that gives its id to `toastRegion.root()`, `title()`, `description()`, `action()` and `close()`.",
})
