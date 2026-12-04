import { clientEntry } from "remix/component"
import { Button } from "ui-sdk-remix/button"
import { createToaster, ToastRegion } from "ui-sdk-remix/toast"

const toaster = createToaster()

export const ToastDemo = clientEntry(import.meta.url, function ToastDemo() {
  let count = 0

  return () => (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0.5rem" }}>
      <Button
        action={() => {
          count++
          toaster("Event created", { description: `Team sync #${count}, Friday at 10:00.` })
        }}
      >
        Show a toast
      </Button>
      <Button
        action={() => {
          toaster.success("Message sent", {
            action: { label: "Undo", onAction: () => void toaster("Message unsent") },
          })
        }}
      >
        With an action
      </Button>
      <Button
        action={() => {
          void toaster.promise(new Promise((resolve) => setTimeout(resolve, 1500)), {
            loading: "Uploading report.pdf…",
            success: "Report uploaded",
            error: "The upload failed",
          })
        }}
      >
        A promise
      </Button>
      <ToastRegion toaster={toaster} aria-label="Notifications" />
    </div>
  )
})
