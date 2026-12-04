import { clientEntry, type Handle } from "remix/component"
import { command } from "ui-sdk-remix/command"
import { dialog } from "ui-sdk-remix/dialog"
import { useShortcutHint } from "ui-sdk-remix/shortcuts"

const actions = ["Go to inbox", "Go to drafts", "Compose message", "Archive selected", "Mark all as read"]

/** The empty part stays in the page as a live region: its text is there only while nothing matches. */
function EmptyText(handle: Handle) {
  return () => (command.read(handle).slotState("empty").empty ? "Nothing matches." : null)
}

// A command palette in a dialog, opened by its button or by Mod+J.
export const CommandDialog = clientEntry(import.meta.url, function CommandDialog(handle: Handle) {
  const hint = useShortcutHint(handle, "Mod+J")
  let open = false
  let query = ""
  let last = ""

  return () => (
    <div>
      <dialog.Context
        open={open}
        onOpenChange={(next) => {
          open = next
          // The palette stays in the page while closed, so it starts over as it opens.
          if (next) {
            query = ""
          }
          handle.update()
        }}
      >
        <button mix={dialog.trigger({ shortcut: "Mod+J" })}>
          Open palette <kbd>{hint.text}</kbd>
        </button>
        <div mix={dialog.backdrop()} />
        <div mix={dialog.content()}>
          <h2 mix={dialog.title()}>Mail commands</h2>
          <command.Context
            query={query}
            onQueryChange={(next) => {
              query = next
              handle.update()
            }}
            onAction={(value) => {
              last = value
              open = false
              handle.update()
            }}
          >
            <div aria-label="Mail commands" mix={command.root()}>
              <div>
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <circle cx="7" cy="7" r="4.5" fill="none" stroke="currentColor" stroke-width="1.5" />
                  <path d="m10.5 10.5 3 3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
                </svg>
                <input mix={command.input()} placeholder="What do you need?" />
              </div>
              <div mix={command.list()}>
                {actions.map((action) => (
                  <command.ItemContext key={action} value={action}>
                    <div mix={command.item()}>{action}</div>
                  </command.ItemContext>
                ))}
                <div mix={command.empty()}>
                  <EmptyText />
                </div>
              </div>
            </div>
          </command.Context>
        </div>
      </dialog.Context>
      <p aria-live="polite">{last ? `Ran “${last}”` : "No command run yet."}</p>
    </div>
  )
})
