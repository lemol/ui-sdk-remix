import { clientEntry, css, type Handle } from "remix/component"
import { button } from "ui-sdk-remix/button"
import { createResizableController, resizable } from "ui-sdk-remix/resizable"

const folders = ["Inbox", "Drafts", "Sent", "Archive"]
const messages = [
  { from: "Ada", subject: "The date picker's month header" },
  { from: "Grace", subject: "Release notes for 0.4" },
  { from: "Linus", subject: "Re: hydration of mixins" },
]

/** A collapsed panel drops its padding too, so nothing of it shows. */
const pane = css({ whiteSpace: "nowrap", "&[data-collapsed]": { padding: 0 } })

const list = css({ margin: 0, padding: 0, listStyle: "none", display: "grid", gap: "0.5rem" })

/** Hides or shows the folders, labelled from the panel's state. */
function FoldersToggle(handle: Handle<{ controller: ReturnType<typeof createResizableController> }>) {
  return () => {
    const { controller } = handle.props
    const collapsed = resizable.read(handle).slotState("panel", { id: "mail-folders" }).collapsed
    return (
      <button.Context action={() => (collapsed ? controller.expand("mail-folders") : controller.collapse("mail-folders"))}>
        <button aria-controls="mail-folders" aria-expanded={!collapsed} mix={button.root()}>
          {collapsed ? "Show folders" : "Hide folders"}
        </button>
      </button.Context>
    )
  }
}

export const ResizableMixins = clientEntry(import.meta.url, function ResizableMixins(handle: Handle) {
  const controller = createResizableController()
  let committed = "25% / 75%"

  return () => (
    <resizable.Context controller={controller}>
      <div style={{ display: "grid", justifyItems: "start", gap: "0.75rem", width: "100%" }}>
        <FoldersToggle controller={controller} />
        <div
          style={{ height: "14rem" }}
          mix={[
            resizable.root(),
            resizable.onLayoutCommit((event) => {
              committed = (event.value as number[]).map((size) => `${Math.round(size)}%`).join(" / ")
              handle.update()
            }),
          ]}
        >
          <aside
            aria-label="Folders"
            mix={[pane, resizable.panel({ id: "mail-folders", defaultSize: 25, minSize: 18, collapsible: true })]}
          >
            <ul mix={list}>
              {folders.map((folder) => (
                <li key={folder}>{folder}</li>
              ))}
            </ul>
          </aside>
          <div mix={resizable.handle()} aria-label="Resize folders" />
          <section aria-label="Messages" mix={[pane, resizable.panel({ minSize: 40 })]}>
            <ul mix={list}>
              {messages.map((message) => (
                <li key={message.subject}>
                  <strong>{message.from}</strong> {message.subject}
                </li>
              ))}
            </ul>
          </section>
        </div>
        <small>Committed layout: {committed}</small>
      </div>
    </resizable.Context>
  )
})
