import { clientEntry, type Handle } from "remix/component"
import { button } from "ui-sdk-remix/button"
import { createToaster, toastRegion } from "ui-sdk-remix/toast"

const toaster = createToaster<string>()

/** A button that runs `action` when pressed. */
function ActionButton(handle: Handle<{ action: () => void; children: string }>) {
  return () => (
    <button.Context action={handle.props.action}>
      <button mix={button.root()}>{handle.props.children}</button>
    </button.Context>
  )
}

/** The region's toasts, read from the nearest region: each one's title, description and action. */
function Toasts(handle: Handle) {
  return () => {
    const { toasts } = toastRegion.read(handle).slotState("region")
    return (
      <ol mix={toastRegion.list()}>
        {toasts.map(({ toast }) => (
          <toastRegion.RootContext key={toast.id} id={toast.id}>
            <li mix={toastRegion.root()}>
              <div>
                {toast.title != null && <div mix={toastRegion.title()}>{toast.title as string}</div>}
                {toast.description != null && <div mix={toastRegion.description()}>{toast.description as string}</div>}
              </div>
              {toast.action && (
                <button type="button" mix={toastRegion.action()}>
                  {toast.action.label as string}
                </button>
              )}
            </li>
          </toastRegion.RootContext>
        ))}
      </ol>
    )
  }
}

export const ToastDemo = clientEntry(import.meta.url, function ToastDemo() {
  let count = 0

  return () => (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0.5rem" }}>
      <ActionButton
        action={() => {
          count++
          toaster("Event created", { description: `Team sync #${count}, Friday at 10:00.` })
        }}
      >
        Show a toast
      </ActionButton>
      <ActionButton
        action={() => {
          toaster.success("Message sent", {
            action: { label: "Undo", onAction: () => void toaster("Message unsent") },
          })
        }}
      >
        With an action
      </ActionButton>
      <ActionButton
        action={() => {
          void toaster.promise(new Promise((resolve) => setTimeout(resolve, 1500)), {
            loading: "Uploading report.pdf…",
            success: "Report uploaded",
            error: "The upload failed",
          })
        }}
      >
        A promise
      </ActionButton>
      <toastRegion.Context toaster={toaster} label="Notifications">
        <section mix={toastRegion.region()}>
          <Toasts />
        </section>
      </toastRegion.Context>
    </div>
  )
})
