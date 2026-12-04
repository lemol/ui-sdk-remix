import { ToastDemo } from "../../demos/public/toast/basic.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Basic",
      description: "A toaster made with createToaster() shows its toasts in its ToastRegion.",
      component: ToastDemo,
      file: "toast/basic.tsx",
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
    "Toasts are data, not components you render: call toaster(…) from an event handler, and the region renders each one. Without children, the region renders a toast's title, description and action itself, and a close button when it has `cancel`.",
})
