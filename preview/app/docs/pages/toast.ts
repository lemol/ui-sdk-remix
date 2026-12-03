import { ToastDemo } from "../../demos/public/toast/basic.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  styles: "toast/toast.css",
  examples: [
    {
      title: "Basic",
      description: "A toaster made with createToaster() shows its toasts in its ToastRegion. Hover the stack to expand it.",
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
    "Toasts are data, not components you render: call toaster(…) from an event handler, and the region renders each one. Without children, the region renders a toast's title, description, action and close button itself.",
})
