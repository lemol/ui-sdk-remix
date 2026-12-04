import { clientEntry, on, type Handle } from "remix/component"
import { toolbar } from "ui-sdk-remix/toolbar"

const messages = ["Invoice #2041", "Standup notes", "Your trip to Lisbon"]

export const ToolbarMixins = clientEntry(import.meta.url, function ToolbarMixins(handle: Handle) {
  let selected = false
  let query = ""
  let last = "Nothing yet"

  const act = (label: string) =>
    on<HTMLButtonElement, "click">("click", () => {
      last = `${label} ${messages.length} messages`
      selected = false
      handle.update()
    })

  return () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", width: "min(100%, 30rem)" }}>
      <toolbar.Context>
        <div aria-label="Messages" mix={toolbar.root()}>
          <button
            aria-pressed={selected}
            mix={[
              toolbar.button(),
              on("click", () => {
                selected = !selected
                handle.update()
              }),
            ]}
          >
            Select all
          </button>
          <div mix={toolbar.separator()} />
          <toolbar.GroupContext disabled={!selected}>
            <div aria-label="Selection" mix={toolbar.group()}>
              <button mix={[toolbar.button(), act("Archived")]}>Archive</button>
              <button mix={[toolbar.button(), act("Deleted")]}>Delete</button>
            </div>
          </toolbar.GroupContext>
          <div mix={toolbar.separator()} />
          <input
            type="search"
            placeholder="Filter"
            aria-label="Filter messages"
            mix={[
              toolbar.input(),
              on("input", (event) => {
                query = event.currentTarget.value.toLowerCase()
                handle.update()
              }),
            ]}
          />
          <a href="#toolbar-help" mix={toolbar.link()}>
            Help
          </a>
        </div>
      </toolbar.Context>
      <ul style={{ margin: 0 }}>
        {messages
          .filter((message) => message.toLowerCase().includes(query))
          .map((message) => (
            <li key={message} style={{ fontWeight: selected ? 600 : 400 }}>
              {message}
            </li>
          ))}
      </ul>
      <small>Last action: {last}</small>
    </div>
  )
})
