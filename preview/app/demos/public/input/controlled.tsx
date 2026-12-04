import { clientEntry, type Handle } from "remix/component"
import { field } from "ui-sdk-remix/field"
import { input } from "ui-sdk-remix/input"

const limit = 24

export const InputControlled = clientEntry(import.meta.url, function InputControlled(handle: Handle) {
  let username = "ada"
  return () => (
    <field.Context name="username">
      <div mix={field.root()} style={{ width: "min(100%, 20rem)" }}>
        <label mix={field.label()}>Username</label>
        <input.Context value={username}>
          {/* Core doesn't write a controlled value to the element: Remix does, from `value`. */}
          <input
            name="username"
            value={username}
            mix={[
              field.control(),
              input.root(),
              input.onValueChange((event) => {
                // Lowercase letters, digits and dashes only.
                username = event.value.toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, limit)
                handle.update()
              }),
            ]}
          />
        </input.Context>
        <p mix={field.description()}>
          ui-sdk.dev/@{username || "…"} · {username.length}/{limit}
        </p>
      </div>
    </field.Context>
  )
})
