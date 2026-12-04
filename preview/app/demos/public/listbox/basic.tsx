import { clientEntry, type Handle } from "remix/component"
import { listbox } from "ui-sdk-remix/listbox"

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
      <listbox.Context
        name="plan"
        value={plan}
        onValueChange={(next) => {
          plan = next as string | null
          handle.update()
        }}
      >
        <div aria-labelledby="plan-label" mix={listbox.root()}>
          {plans.map((item) => (
            <listbox.ItemContext key={item.value} value={item.value} label={item.name} disabled={item.disabled}>
              <div mix={listbox.item()}>
                <span>
                  {item.name} <small>{item.price}</small>
                  <br />
                  <small>{item.detail}</small>
                </span>
                <span mix={listbox.itemIndicator()} />
              </div>
            </listbox.ItemContext>
          ))}
        </div>
        <input mix={listbox.formInput()} />
      </listbox.Context>
      <p>
        Plan: <code>{plan ?? "none"}</code>
      </p>
    </div>
  )
})
