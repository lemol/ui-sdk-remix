import { clientEntry, css, on, type Handle } from "remix/component"
import { createToaster, toastRegion } from "ui-sdk-remix/toast"

const toaster = createToaster<string>()

const row = css({ display: "flex", justifyContent: "space-between", alignItems: "center" })
const body = css({ display: "grid", gap: "0.125rem", flex: 1 })

/** The region's toasts, read from the nearest region and written as our own markup. */
function Toasts(handle: Handle) {
  return () => {
    const { toasts } = toastRegion.read(handle).slotState("region")
    return (
      <ol mix={toastRegion.list()}>
        {toasts.map(({ toast }) => (
          // Shares the toast's id with the parts inside, which read it `from` the root.
          <toastRegion.RootContext key={toast.id} id={toast.id}>
            <li mix={toastRegion.root()}>
              <div mix={body}>
                <div mix={toastRegion.title()}>{toast.title as string}</div>
                <div mix={toastRegion.description()}>{toast.description as string}</div>
              </div>
              <button type="button" mix={toastRegion.action()}>
                {toast.action?.label as string}
              </button>
              <button type="button" mix={toastRegion.close()} aria-label="Dismiss" />
            </li>
          </toastRegion.RootContext>
        ))}
      </ol>
    )
  }
}

export const ToastMixins = clientEntry(import.meta.url, function ToastMixins(handle: Handle) {
  let inbox = ["Invoice #2041", "Lunch on Friday?", "Your build passed"]

  function archive(subject: string) {
    inbox = inbox.filter((item) => item !== subject)
    handle.update()
    toaster("Conversation archived", {
      description: subject,
      action: {
        label: "Undo",
        onAction: () => {
          inbox = [...inbox, subject]
          handle.update()
        },
      },
    })
  }

  return () => (
    <div style={{ display: "grid", gap: "0.5rem", width: "min(100%, 20rem)" }}>
      {inbox.map((subject) => (
        <div key={subject} mix={row}>
          <span>{subject}</span>
          <button type="button" mix={on("click", () => archive(subject))}>
            Archive
          </button>
        </div>
      ))}
      {inbox.length === 0 && <small>Inbox zero.</small>}
      <toastRegion.Context toaster={toaster} label="Inbox notifications">
        <section mix={toastRegion.region()}>
          <Toasts />
        </section>
      </toastRegion.Context>
    </div>
  )
})
