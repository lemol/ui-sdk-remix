import { clientEntry } from "remix/component"
import { accordion } from "ui-sdk-remix/accordion"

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
    <accordion.Context defaultValue={["shipping"]}>
      <div mix={accordion.root()}>
        {questions.map((item) => (
          // The item's Context shares its value with the header, trigger and panel inside.
          <accordion.ItemContext key={item.value} value={item.value}>
            <div mix={accordion.item()}>
              <h3 mix={accordion.header()}>
                <button mix={accordion.trigger()}>{item.question}</button>
              </h3>
              <div mix={accordion.panel()}>
                <p>{item.answer}</p>
              </div>
            </div>
          </accordion.ItemContext>
        ))}
      </div>
    </accordion.Context>
  )
})
