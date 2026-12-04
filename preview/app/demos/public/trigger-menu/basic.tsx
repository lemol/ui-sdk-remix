import { clientEntry, type Handle } from "remix/component"
import { triggerMenu } from "ui-sdk-remix/trigger-menu"

const people = [
  { value: "ada", label: "Ada Lovelace" },
  { value: "grace", label: "Grace Hopper" },
  { value: "alan", label: "Alan Turing" },
  { value: "katherine", label: "Katherine Johnson" },
]

const commands = [
  { value: "todo", label: "todo" },
  { value: "heading", label: "heading" },
  { value: "quote", label: "quote" },
  { value: "divider", label: "divider" },
]

/** The open trigger's data items that match the query, read from the content's state: core filters them. */
function Suggestions(handle: Handle) {
  return () =>
    (triggerMenu.read(handle).slotState("content").items as { value: string; label: string }[]).map((item) => (
      <triggerMenu.ItemContext key={item.value} value={item.value} label={item.label}>
        <div mix={triggerMenu.item()}>{item.label}</div>
      </triggerMenu.ItemContext>
    ))
}

export const TriggerMenuDemo = clientEntry(import.meta.url, function TriggerMenuDemo() {
  return () => (
    <div style={{ width: "min(100%, 28rem)" }}>
      <triggerMenu.Context
        triggers={[
          { char: "@", items: people },
          { char: "/", items: commands },
        ]}
      >
        <textarea
          mix={triggerMenu.input()}
          aria-label="Comment"
          placeholder="Write a comment. Type @ to mention someone, or / for a command."
          rows={4}
        />
        <div mix={triggerMenu.content()}>
          <div mix={triggerMenu.list()}>
            <Suggestions />
          </div>
        </div>
      </triggerMenu.Context>
    </div>
  )
})
