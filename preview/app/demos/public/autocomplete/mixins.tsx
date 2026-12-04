import { clientEntry, css, type Handle } from "remix/component"
import { autocomplete } from "ui-sdk-remix/autocomplete"

const groups = [
  { id: "recent", label: "Recent", icon: "↺", items: ["dialog focus trap", "select placeholder"] },
  { id: "guides", label: "Guides", icon: "§", items: ["Styling with data attributes", "Server rendering", "Forms"] },
]

// web.css has no look for an autocomplete's group labels, so this one is ours.
const groupLabel = css({
  padding: "0.375rem 0.5rem 0.25rem",
  color: "var(--ui-muted-foreground)",
  fontSize: "calc(var(--ui-font-size) - 0.125rem)",
})
const icon = css({ display: "inline-block", width: "1.25rem", opacity: 0.6 })

/** The empty part stays in the page as a live region: its text is there only while nothing matches. */
function EmptyText(handle: Handle) {
  return () => (autocomplete.read(handle).slotState("empty").empty ? "No suggestions. Press Enter to search." : null)
}

export const AutocompleteMixins = clientEntry(import.meta.url, function AutocompleteMixins(handle: Handle) {
  let text = ""
  let searched = ""

  return () => (
    <div>
      <autocomplete.Context
        submitOnSelect
        onSubmit={(value) => {
          searched = value
          handle.update()
        }}
      >
        <div
          mix={autocomplete.onValueChange((event) => {
            text = event.value
            handle.update()
          })}
        >
          <label mix={autocomplete.label()}>Search the docs</label>
          <input mix={autocomplete.input()} placeholder="Try “dialog”" />
          <div mix={autocomplete.content({ sideOffset: 6 })}>
            <div mix={autocomplete.list()}>
              {groups.map((group) => (
                <autocomplete.GroupContext key={group.id}>
                  <div mix={autocomplete.group()}>
                    <div mix={[groupLabel, autocomplete.groupLabel()]}>{group.label}</div>
                    {group.items.map((item) => (
                      <autocomplete.ItemContext key={item} value={item}>
                        <div mix={autocomplete.item()}>
                          <span mix={[icon, autocomplete.itemIcon()]}>{group.icon}</span>
                          <span mix={autocomplete.itemText({ text: item, write: true })}>{item}</span>
                        </div>
                      </autocomplete.ItemContext>
                    ))}
                  </div>
                </autocomplete.GroupContext>
              ))}
            </div>
            <div mix={autocomplete.empty()}>
              <EmptyText />
            </div>
          </div>
        </div>
      </autocomplete.Context>
      <p>
        Text: <code>{JSON.stringify(text)}</code> · Searched: <code>{searched || "nothing yet"}</code>
      </p>
    </div>
  )
})
