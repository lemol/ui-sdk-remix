import { clientEntry } from "remix/component"
import { accordion } from "ui-sdk-remix/accordion"

const sections = [
  { value: "account", title: "Account", text: "Your name, email and password." },
  { value: "billing", title: "Billing", text: "Your plan, payment method and invoices." },
  { value: "danger", title: "Delete account (disabled)", text: "Removes everything, for good.", disabled: true },
]

export const AccordionMultiple = clientEntry(import.meta.url, function AccordionMultiple() {
  return () => (
    <accordion.Context multiple defaultValue={["account", "billing"]}>
      <div mix={accordion.root()}>
        {sections.map((section) => (
          <accordion.ItemContext key={section.value} value={section.value} disabled={section.disabled}>
            <div mix={accordion.item()}>
              <h3 mix={accordion.header()}>
                <button mix={accordion.trigger()}>{section.title}</button>
              </h3>
              <div mix={accordion.panel()}>
                <p>{section.text}</p>
              </div>
            </div>
          </accordion.ItemContext>
        ))}
      </div>
    </accordion.Context>
  )
})
