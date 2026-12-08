import { clientEntry, type Handle } from "remix/component"
import { select } from "ui-sdk-remix/select/native"

const roles = [
  { value: "viewer", label: "Viewer", hint: "Can read everything" },
  { value: "editor", label: "Editor", hint: "Can change content" },
  { value: "admin", label: "Admin", hint: "Can manage members" },
  { value: "owner", label: "Owner", hint: "Full access, billing included", disabled: true },
]

/** `<selectedcontent>`, which the JSX types don't know yet: the browser copies the chosen option's content into it. */
const SelectedContent = "selectedcontent" as "span"

export const NativeSelectDemo = clientEntry(import.meta.url, function NativeSelectDemo(handle: Handle) {
  let role = "viewer"

  return () => (
    <div>
      <label class="select-label" for="native-select-role">
        Role
      </label>
      <select.Context value={role}>
        <select
          id="native-select-role"
          name="role"
          mix={[
            select.root(),
            select.onValueChange((event) => {
              role = event.value as string
              handle.update()
            }),
          ]}
        >
          <button>
            <SelectedContent />
          </button>
          {roles.map((item) => (
            <option key={item.value} value={item.value} disabled={item.disabled} selected={item.value === role}>
              <span>
                <span class="option-text">{item.label}</span>
                <br />
                <small>{item.hint}</small>
              </span>
            </option>
          ))}
        </select>
      </select.Context>
      <p>
        Selected: <code>{role}</code>
      </p>
    </div>
  )
})
