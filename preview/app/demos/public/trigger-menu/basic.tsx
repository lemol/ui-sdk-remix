import { clientEntry } from "remix/component"
import { TriggerMenu, TriggerMenuInput } from "ui-sdk-remix/trigger-menu"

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

export const TriggerMenuDemo = clientEntry(import.meta.url, function TriggerMenuDemo() {
  return () => (
    <div class="trigger-demo">
      <TriggerMenu
        triggers={[
          { char: "@", items: people },
          { char: "/", items: commands },
        ]}
      >
        <TriggerMenuInput
          class="trigger-input"
          aria-label="Comment"
          placeholder="Write a comment. Type @ to mention someone, or / for a command."
          rows={4}
        />
      </TriggerMenu>
    </div>
  )
})
