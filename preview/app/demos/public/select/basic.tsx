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
    <div class="select-field">
      <Select
        name="role"
        value={role}
        onValueChange={(next) => {
          role = next
          handle.update()
        }}
      >
        <SelectLabel class="select-label">Role</SelectLabel>
        <SelectTrigger class="select-trigger">
          <SelectValue placeholder="Choose a role" />
          <svg class="select-icon" viewBox="0 0 16 16" aria-hidden="true">
            <path d="m5 6 3-3 3 3M5 10l3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.5" />
          </svg>
        </SelectTrigger>
        <SelectContent class="select-content" sideOffset={6}>
          {roles.map((item) => (
            <SelectItem key={item.value} value={item.value} label={item.label} disabled={item.disabled} class="select-item">
              <span class="select-item-text">
                <SelectItemText>{item.label}</SelectItemText>
                <span class="select-item-hint">{item.hint}</span>
              </span>
              <SelectItemIndicator class="select-item-indicator">
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path d="m3.5 8.5 3 3 6-7" fill="none" stroke="currentColor" stroke-width="1.6" />
                </svg>
              </SelectItemIndicator>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <p class="select-output">
        Selected: <code>{role ?? "nothing"}</code>
      </p>
    </div>
  )
})
