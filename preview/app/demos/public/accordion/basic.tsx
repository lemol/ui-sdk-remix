import { clientEntry } from "remix/component"
import { Accordion, AccordionHeader, AccordionItem, AccordionPanel, AccordionTrigger } from "ui-sdk-remix/accordion"

const questions = [
  {
    value: "shipping",
    question: "How long does shipping take?",
    answer: "Orders ship within two business days and arrive in three to five.",
  },
  {
    value: "returns",
    question: "Can I return an order?",
    answer: "Yes. Send it back within 30 days, unused, for a full refund.",
  },
  {
    value: "support",
    question: "How do I reach support?",
    answer: "Write to us any time. We answer within a day, weekends included.",
  },
]

export const AccordionDemo = clientEntry(import.meta.url, function AccordionDemo() {
  return () => (
    <Accordion defaultValue={["shipping"]}>
      {questions.map((item) => (
        <AccordionItem key={item.value} value={item.value}>
          <AccordionHeader>
            <AccordionTrigger>
              {item.question}
            </AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel>
            <p>{item.answer}</p>
          </AccordionPanel>
        </AccordionItem>
      ))}
    </Accordion>
  )
})
