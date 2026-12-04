import { clientEntry, css, type Handle } from "remix/component"
import { command } from "ui-sdk-remix/command"

const groups = [
  {
    id: "document",
    label: "Document",
    items: [
      { value: "duplicate", label: "Duplicate", shortcut: "Mod+Shift+D" },
      { value: "rename", label: "Rename…" },
      { value: "export-pdf", label: "Export as PDF", keywords: ["download", "print"] },
    ],
  },
  {
    id: "view",
    label: "View",
    items: [
      { value: "toggle-sidebar", label: "Toggle sidebar", shortcut: "Mod+Alt+B" },
      { value: "zen", label: "Focus mode", keywords: ["zen", "distraction"] },
    ],
  },
]

const panel = css({
  width: "20rem",
  border: "1px solid var(--ui-border)",
  borderRadius: "calc(var(--ui-radius) * 1.5)",
  background: "var(--ui-background)",
  "& [data-slot=command-input]": {
    width: "100%",
    padding: "0.625rem 0.75rem",
    border: 0,
    borderBottom: "1px solid var(--ui-border)",
    background: "transparent",
    font: "inherit",
    outline: "none",
  },
})

/** The empty part stays in the page as a live region: its text is there only while nothing matches. */
function EmptyText(handle: Handle) {
  return () => (command.read(handle).slotState("empty").empty ? "No commands match." : null)
}

export const CommandMixins = clientEntry(import.meta.url, function CommandMixins(handle: Handle) {
  let highlighted: string | null = null
  let ran = ""

  return () => (
    <div>
      <command.Context
        onAction={(value) => {
          ran = value
          handle.update()
        }}
      >
        <div
          aria-label="Editor commands"
          mix={[
            panel,
            command.root(),
            command.onValueChange((event) => {
              highlighted = event.value
              handle.update()
            }),
          ]}
        >
          <input mix={command.input()} placeholder="Run a command…" />
          <div mix={command.list()}>
            {groups.flatMap((group, index) => [
              index > 0 && <div key={`separator-${group.id}`} mix={command.separator()} />,
              <command.GroupContext key={group.id}>
                <div mix={command.group()}>
                  <div mix={command.groupLabel()}>{group.label}</div>
                  {group.items.map((item) => (
                    <command.ItemContext
                      key={item.value}
                      value={item.value}
                      label={item.label}
                      keywords={item.keywords}
                      shortcut={item.shortcut}
                    >
                      <div mix={command.item()}>
                        <span mix={command.itemText({ text: item.label, write: true })}>{item.label}</span>
                        {item.shortcut && (
                          <kbd mix={command.shortcut()} />
                        )}
                      </div>
                    </command.ItemContext>
                  ))}
                </div>
              </command.GroupContext>,
            ])}
            <div mix={command.empty()}>
              <EmptyText />
            </div>
          </div>
        </div>
      </command.Context>
      <p>
        Highlighted: <code>{highlighted ?? "none"}</code> · Ran: <code>{ran || "nothing yet"}</code>
      </p>
    </div>
  )
})
