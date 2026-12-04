import { clientEntry, css, type Handle } from "remix/component"
import { triggerMenu } from "ui-sdk-remix/trigger-menu"

const people = [
  { value: "ada", label: "Ada Lovelace" },
  { value: "grace", label: "Grace Hopper" },
  { value: "alan", label: "Alan Turing" },
]

const issues = [
  { value: "142", label: "Menu closes on scroll" },
  { value: "157", label: "Dark mode contrast" },
  { value: "163", label: "Keyboard trap in dialog" },
]

const icon = css({ display: "inline-block", minWidth: "2.5rem", opacity: 0.6, fontVariantNumeric: "tabular-nums" })

/**
 * Composed items: neither trigger has `items`, so the menu lists what's
 * written here, and this reader writes the items for the trigger typed.
 */
function Suggestions(handle: Handle) {
  return () => {
    const { trigger } = triggerMenu.read(handle).slotState("content")
    const items = trigger === "#" ? issues : people
    return items.map((item) => (
      <triggerMenu.ItemContext key={`${trigger}${item.value}`} value={item.value} label={item.label}>
        <div mix={triggerMenu.item()}>
          <span mix={[icon, triggerMenu.itemIcon()]}>{trigger === "#" ? `#${item.value}` : "@"}</span>
          {item.label}
        </div>
      </triggerMenu.ItemContext>
    ))
  }
}

/** The empty part stays in the page: its text is there only while nothing matches. */
function EmptyText(handle: Handle) {
  return () => {
    const empty = triggerMenu.read(handle).slotState("empty")
    return empty.empty ? `Nothing matches “${empty.query}”.` : null
  }
}

export const TriggerMenuMixins = clientEntry(import.meta.url, function TriggerMenuMixins(handle: Handle) {
  let query = ""
  let picked = ""

  return () => (
    <div style={{ width: "min(100%, 28rem)" }}>
      <triggerMenu.Context
        triggers={[{ char: "@" }, { char: "#", insert: (item) => `#${item.value} ` }]}
        onSelect={(value, details) => {
          picked = `${details.trigger}${value}`
          handle.update()
        }}
      >
        <div
          mix={triggerMenu.onQueryChange((event) => {
            query = event.value
            handle.update()
          })}
        >
          <textarea
            mix={triggerMenu.input()}
            aria-label="Comment"
            rows={3}
            placeholder="Type @ to mention someone, or # to link an issue."
          />
          <div mix={triggerMenu.content({ sideOffset: 4 })}>
            <div mix={triggerMenu.list()}>
              <Suggestions />
            </div>
            <div mix={triggerMenu.empty()}>
              <EmptyText />
            </div>
          </div>
        </div>
      </triggerMenu.Context>
      <p>
        Query: <code>{JSON.stringify(query)}</code> · Picked: <code>{picked || "nothing yet"}</code>
      </p>
    </div>
  )
})
