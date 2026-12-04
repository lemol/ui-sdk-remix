import { clientEntry } from "remix/component"
import { Accordion, AccordionHeader, AccordionItem, AccordionPanel, AccordionTrigger } from "ui-sdk-remix/accordion"

export const AccordionMultiple = clientEntry(import.meta.url, function AccordionMultiple() {
  return () => (
    <Accordion multiple defaultValue={["account", "billing"]}>
      <AccordionItem value="account">
        <AccordionHeader>
          <AccordionTrigger>Account</AccordionTrigger>
        </AccordionHeader>
        <AccordionPanel>
          <p>Your name, email and password.</p>
        </AccordionPanel>
      </AccordionItem>
      <AccordionItem value="billing">
        <AccordionHeader>
          <AccordionTrigger>Billing</AccordionTrigger>
        </AccordionHeader>
        <AccordionPanel>
          <p>Your plan, payment method and invoices.</p>
        </AccordionPanel>
      </AccordionItem>
      <AccordionItem value="danger" disabled>
        <AccordionHeader>
          <AccordionTrigger>Delete account (disabled)</AccordionTrigger>
        </AccordionHeader>
        <AccordionPanel>
          <p>Removes everything, for good.</p>
        </AccordionPanel>
      </AccordionItem>
    </Accordion>
  )
})
