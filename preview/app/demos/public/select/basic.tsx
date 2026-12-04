import { clientEntry, type Handle } from "remix/component"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "ui-sdk-remix/select"

const roles = [
  { value: "viewer", label: "Viewer", hint: "Can read everything" },
  { value: "editor", label: "Editor", hint: "Can change content" },
  { value: "admin", label: "Admin", hint: "Can manage members" },
  { value: "owner", label: "Owner", hint: "Full access, billing included", disabled: true },
]

export const SelectDemo = clientEntry(import.meta.url, function SelectDemo(handle: Handle) {
  let role: string | null = "viewer"

  return () => (
    <div>
      <Select
        name="role"
        value={role}
        onValueChange={(next) => {
          role = next
          handle.update()
        }}
      >
        <SelectLabel>Role</SelectLabel>
        <SelectTrigger>
          <SelectValue placeholder="Choose a role" />
        </SelectTrigger>
        <SelectContent sideOffset={6}>
          {roles.map((item) => (
            <SelectItem key={item.value} value={item.value} label={item.label} disabled={item.disabled}>
              <span>
                <SelectItemText>{item.label}</SelectItemText>
                <br />
                <small>{item.hint}</small>
              </span>
              <SelectItemIndicator />
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <p>
        Selected: <code>{role ?? "nothing"}</code>
      </p>
    </div>
  )
})
