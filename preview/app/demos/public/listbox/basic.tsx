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
    <div>
      <p id="plan-label">Plan</p>
      <Listbox
        name="plan"
        aria-labelledby="plan-label"
        value={plan}
        onValueChange={(next) => {
          plan = next as string | null
          handle.update()
        }}
      >
        {plans.map((item) => (
          <ListboxItem key={item.value} value={item.value} label={item.name} disabled={item.disabled}>
            <span>
              {item.name} <small>{item.price}</small>
              <br />
              <small>{item.detail}</small>
            </span>
            <ListboxItemIndicator />
          </ListboxItem>
        ))}
      </Listbox>
      <p>
        Plan: <code>{plan ?? "none"}</code>
      </p>
    </div>
  )
})
