import { clientEntry, type Handle } from "remix/component"
import { Listbox, ListboxItem, ListboxItemIndicator } from "ui-sdk-remix/listbox"

const plans = [
  { value: "hobby", name: "Hobby", price: "Free", detail: "One project, community support" },
  { value: "pro", name: "Pro", price: "$20/mo", detail: "Unlimited projects, email support" },
  { value: "team", name: "Team", price: "$80/mo", detail: "Shared workspaces and roles" },
  { value: "enterprise", name: "Enterprise", price: "Talk to us", detail: "SSO, audit logs, SLAs", disabled: true },
]

export const ListboxDemo = clientEntry(import.meta.url, function ListboxDemo(handle: Handle) {
  let plan: string | null = "pro"

  return () => (
    <div class="listbox-demo">
      <p id="plan-label" class="listbox-label">
        Plan
      </p>
      <Listbox
        class="listbox"
        name="plan"
        aria-labelledby="plan-label"
        value={plan}
        onValueChange={(next) => {
          plan = next as string | null
          handle.update()
        }}
      >
        {plans.map((item) => (
          <ListboxItem key={item.value} value={item.value} label={item.name} disabled={item.disabled} class="listbox-item">
            <span class="listbox-item-body">
              <span class="listbox-item-name">{item.name}</span>
              <span class="listbox-item-detail">{item.detail}</span>
            </span>
            <span class="listbox-item-price">{item.price}</span>
            <ListboxItemIndicator class="listbox-indicator">
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="m3.5 8.5 3 3 6-7" fill="none" stroke="currentColor" stroke-width="1.6" />
              </svg>
            </ListboxItemIndicator>
          </ListboxItem>
        ))}
      </Listbox>
      <p class="listbox-output">
        Plan: <code>{plan ?? "none"}</code>
      </p>
    </div>
  )
})
