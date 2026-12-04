import { clientEntry, css, type Handle } from "remix/component"
import { menu } from "ui-sdk-remix/menu"

const row = css({ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "1rem" })

/** An item's keys for this platform, from the nearest menu's `apple`, which the browser knows and the server doesn't. */
function Keys(handle: Handle<{ apple: string; other: string }>) {
  return () => {
    const { apple } = menu.read(handle).state
    return apple ? handle.props.apple : handle.props.other
  }
}

export const MenuMixins = clientEntry(import.meta.url, function MenuMixins(handle: Handle) {
  let file = "quarterly-report.pdf"
  let status = "Pick an action."
  let starred = false
  let access = "team"

  return () => (
    <div style={{ display: "grid", justifyItems: "center", gap: "1rem" }}>
      <menu.Context
        onAction={(value) => {
          if (value === "duplicate") {
            status = `Made a copy of ${file}.`
          } else if (value === "rename") {
            file = file.startsWith("final-") ? file : `final-${file}`
            status = `Renamed to ${file}.`
          } else {
            status = `Moved ${file} to ${String(value)}.`
          }
          handle.update()
        }}
      >
        <div
          mix={[
            row,
            // The checkable items' changes bubble from the menu's trigger.
            menu.onCheckedChange((event) => {
              starred = event.value
              handle.update()
            }),
            menu.onValueChange((event) => {
              access = event.value
              handle.update()
            }),
          ]}
          style={{ width: "min(100%, 20rem)" }}
        >
          <span>
            {starred ? "★ " : ""}
            {file} <small>({access === "me" ? "only me" : "team"})</small>
          </span>
          <button mix={menu.trigger()} aria-label={`Actions for ${file}`}>
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <circle cx="3" cy="8" r="1.25" fill="currentColor" />
              <circle cx="8" cy="8" r="1.25" fill="currentColor" />
              <circle cx="13" cy="8" r="1.25" fill="currentColor" />
            </svg>
          </button>
        </div>
        <div mix={menu.content({ side: "bottom", align: "end", sideOffset: 6 })}>
          <div mix={menu.item({ value: "rename" })}>Rename</div>
          <div mix={menu.item({ value: "duplicate", shortcut: "mod+d" })}>
            Duplicate
            <span mix={menu.shortcut()}>
              <Keys apple="⌘D" other="Ctrl+D" />
            </span>
          </div>
          <div mix={menu.separator()} />
          <div mix={menu.checkboxItem({ value: "starred", closeOnSelect: false })}>
            <span mix={menu.itemIndicator({ item: "checkbox-item", itemKey: "starred" })} />
            Starred
          </div>
          <div mix={menu.separator()} />
          <menu.RadioGroupContext name="access" defaultValue="team">
            <div mix={menu.radioGroup()}>
              <div mix={menu.groupLabel({ group: "access" })}>Who can see it</div>
              {[
                { value: "me", label: "Only me" },
                { value: "team", label: "My team" },
              ].map((option) => (
                <div key={option.value} mix={menu.radioItem({ value: option.value, closeOnSelect: false })}>
                  <span mix={menu.itemIndicator({ item: "radio-item", itemKey: option.value, group: "access" })} />
                  {option.label}
                </div>
              ))}
            </div>
          </menu.RadioGroupContext>
          <div mix={menu.separator()} />
          <div mix={menu.group({ id: "move" })}>
            <div mix={menu.groupLabel({ group: "move" })}>Move to</div>
            <div mix={menu.item({ value: "Archive" })}>Archive</div>
            <div mix={menu.item({ value: "Trash", destructive: true })}>Trash</div>
          </div>
        </div>
      </menu.Context>
      <p style={{ margin: 0 }} aria-live="polite">
        {status}
      </p>
    </div>
  )
})
