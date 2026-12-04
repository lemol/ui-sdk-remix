import { clientEntry, type Handle } from "remix/component"
import { command } from "ui-sdk-remix/command"

const icon = (path: string) => (
  <svg viewBox="0 0 16 16" aria-hidden="true">
    <path
      d={path}
      fill="none"
      stroke="currentColor"
      stroke-width="1.4"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
)

type Item = {
  value: string
  label: string
  icon: string
  keywords?: string[]
  disabled?: boolean
  shortcut?: string
  page?: string
}

const groups: { label: string; items: Item[] }[] = [
  {
    label: "Files",
    items: [
      { value: "new-file", label: "New file", icon: "M4 2h5l3 3v9H4zM9 2v3h3", shortcut: "Mod+Shift+N" },
      {
        value: "open-recent",
        label: "Open recent",
        icon: "M8 4v4l2.5 1.5M14 8A6 6 0 1 1 2 8a6 6 0 0 1 12 0z",
        keywords: ["history"],
      },
      { value: "share", label: "Share (needs sign-in)", icon: "M8 10V2M5 5l3-3 3 3M3 9v4h10V9", disabled: true },
    ],
  },
  {
    label: "Preferences",
    items: [
      { value: "theme", label: "Change theme…", icon: "M8 2a6 6 0 1 0 0 12A6 6 0 0 0 8 2v12", page: "theme" },
      {
        value: "settings",
        label: "Open settings",
        icon: "M2 5h8M12 5h2M2 11h2M6 11h8M10 3.5v3M4 9.5v3",
        shortcut: "Mod+,",
      },
    ],
  },
]

const themes = [
  { value: "theme-light", label: "Light" },
  { value: "theme-dark", label: "Dark" },
  { value: "theme-system", label: "Match the system" },
]

/** The empty part stays in the page as a live region: its text is there only while nothing matches. */
function EmptyText(handle: Handle) {
  return () => (command.read(handle).slotState("empty").empty ? "No commands found." : null)
}

export const CommandDemo = clientEntry(import.meta.url, function CommandDemo(handle: Handle) {
  let pages: string[] = []
  let last = ""

  return () => (
    <div>
      <command.Context
        pages={pages}
        onPagesChange={(next) => {
          pages = next
          handle.update()
        }}
        onAction={(value) => {
          last = value
          handle.update()
        }}
      >
        <div aria-label="Commands" mix={command.root()}>
          <div>
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <circle cx="7" cy="7" r="4.5" fill="none" stroke="currentColor" stroke-width="1.5" />
              <path d="m10.5 10.5 3 3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
            </svg>
            {pages.length > 0 && <span>{"Theme ›"}</span>}
            <input mix={command.input()} placeholder={pages.length ? "Pick a theme…" : "Type a command…"} />
          </div>
          <div mix={command.list()}>
            {/* The first page's value is null: its commands show only there. */}
            <command.PageContext value={null as unknown as string}>
              <div mix={command.page()}>
                {groups.flatMap((group, index) => [
                  index > 0 && <div key={`separator-${group.label}`} mix={command.separator()} />,
                  <command.GroupContext key={group.label}>
                    <div mix={command.group()}>
                      <div mix={command.groupLabel()}>{group.label}</div>
                      {group.items.map((item) => (
                        <command.ItemContext
                          key={item.value}
                          value={item.value}
                          keywords={item.keywords}
                          disabled={item.disabled}
                          shortcut={item.shortcut}
                          page={item.page}
                        >
                          <div mix={command.item()}>
                            <span mix={command.itemIcon()}>{icon(item.icon)}</span>
                            {item.label}
                            {/* Left empty, core writes the shortcut's keys for this platform. */}
                            {item.shortcut && <span mix={command.shortcut()} />}
                          </div>
                        </command.ItemContext>
                      ))}
                    </div>
                  </command.GroupContext>,
                ])}
              </div>
            </command.PageContext>
            <command.PageContext value="theme">
              <div mix={command.page()}>
                {themes.map((theme) => (
                  <command.ItemContext key={theme.value} value={theme.value}>
                    <div mix={command.item()}>{theme.label}</div>
                  </command.ItemContext>
                ))}
              </div>
            </command.PageContext>
            <div mix={command.empty()}>
              <EmptyText />
            </div>
          </div>
        </div>
      </command.Context>
      <p aria-live="polite">
        {last ? (
          <>
            Ran <code>{last}</code>
          </>
        ) : (
          "Pick a command. Backspace in an empty field goes back a page."
        )}
      </p>
    </div>
  )
})
