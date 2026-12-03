import { clientEntry } from "remix/component"
import { Accordion, AccordionHeader, AccordionItem, AccordionPanel, AccordionTrigger } from "ui-sdk-remix/accordion"

export const AccordionMultiple = clientEntry(import.meta.url, function AccordionMultiple() {
  return () => (
    <Accordion class="accordion" multiple defaultValue={["account", "billing"]}>
      <AccordionItem value="account" class="accordion-item">
        <AccordionHeader class="accordion-header">
          <AccordionTrigger class="accordion-trigger">Account</AccordionTrigger>
        </AccordionHeader>
        <AccordionPanel class="accordion-panel">
          <p>Your name, email and password.</p>
        </AccordionPanel>
      </AccordionItem>
      <AccordionItem value="billing" class="accordion-item">
        <AccordionHeader class="accordion-header">
          <AccordionTrigger class="accordion-trigger">Billing</AccordionTrigger>
        </AccordionHeader>
        <AccordionPanel class="accordion-panel">
          <p>Your plan, payment method and invoices.</p>
        </AccordionPanel>
      </AccordionItem>
      <AccordionItem value="danger" disabled class="accordion-item">
        <AccordionHeader class="accordion-header">
          <AccordionTrigger class="accordion-trigger">Delete account (disabled)</AccordionTrigger>
        </AccordionHeader>
        <AccordionPanel class="accordion-panel">
          <p>Removes everything, for good.</p>
        </AccordionPanel>
      </AccordionItem>
    </Accordion>
  )
})
