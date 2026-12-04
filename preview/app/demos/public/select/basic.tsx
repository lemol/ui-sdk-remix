import { clientEntry, type Handle } from "remix/component"
import { select } from "ui-sdk-remix/select"

const roles = [
  { value: "viewer", label: "Viewer", hint: "Can read everything" },
  { value: "editor", label: "Editor", hint: "Can change content" },
  { value: "admin", label: "Admin", hint: "Can manage members" },
  { value: "owner", label: "Owner", hint: "Full access, billing included", disabled: true },
]

/** The chosen role's label, or the placeholder, read from the select around: the server renders it too. */
function ValueText(handle: Handle) {
  return () => {
    const value = select.read(handle).slotState("value", { placeholder: "Choose a role" })
    return value.placeholder ? "Choose a role" : value.label
  }
}

export const SelectDemo = clientEntry(import.meta.url, function SelectDemo(handle: Handle) {
  let role: string | null = "viewer"

  return () => (
    <div>
      <select.Context
        name="role"
        items={roles}
        value={role}
        onValueChange={(next) => {
          role = next
          handle.update()
        }}
      >
        <div mix={select.root()}>
          <label mix={select.label()}>Role</label>
          <button mix={select.trigger()}>
            <span mix={select.value({ placeholder: "Choose a role" })}>
              <ValueText />
            </span>
          </button>
          <div mix={select.content({ sideOffset: 6 })}>
            <div mix={select.list()}>
              {roles.map((item) => (
                <select.ItemContext key={item.value} value={item.value} label={item.label} disabled={item.disabled}>
                  <div mix={select.item()}>
                    <span>
                      <span mix={select.itemText()}>{item.label}</span>
                      <br />
                      <small>{item.hint}</small>
                    </span>
                    <span mix={select.itemIndicator()} />
                  </div>
                </select.ItemContext>
              ))}
            </div>
          </div>
          <input mix={select.formInput()} />
        </div>
      </select.Context>
      <p>
        Selected: <code>{role ?? "nothing"}</code>
      </p>
    </div>
  )
})
