import { clientEntry, on } from "remix/component"
import { createToaster, ToastRegion } from "ui-sdk-remix/toast"

const toaster = createToaster()

export const ToastDemo = clientEntry(import.meta.url, function ToastDemo() {
  let count = 0

  return () => (
    <div class="toast-demo">
      <button
        type="button"
        class="toast-button"
        mix={on("click", () => {
          count++
          toaster("Event created", { description: `Team sync #${count}, Friday at 10:00.` })
        })}
      >
        Show a toast
      </button>
      <button
        type="button"
        class="toast-button"
        mix={on("click", () => {
          toaster.success("Message sent", {
            action: { label: "Undo", onAction: () => void toaster("Message unsent") },
          })
        })}
      >
        With an action
      </button>
      <button
        type="button"
        class="toast-button"
        mix={on("click", () => {
          void toaster.promise(new Promise((resolve) => setTimeout(resolve, 1500)), {
            loading: "Uploading report.pdf…",
            success: "Report uploaded",
            error: "The upload failed",
          })
        })}
      >
        A promise
      </button>
      <ToastRegion toaster={toaster} class="toast-region" aria-label="Notifications" />
    </div>
  )
})
