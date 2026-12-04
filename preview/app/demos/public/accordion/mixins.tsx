import { clientEntry } from "remix/component"
import { accordion } from "ui-sdk-remix/accordion"

const questions = [
  { value: "shipping", question: "How long does shipping take?", answer: "Orders arrive in three to five business days." },
  { value: "returns", question: "Can I return an order?", answer: "Yes, within 30 days, unused, for a full refund." },
  { value: "support", question: "How do I reach support?", answer: "Write to us any time. We answer within a day." },
]

export const AccordionMixins = clientEntry(import.meta.url, function AccordionMixins() {
  return () => (
    <accordion.Context defaultValue={["shipping"]}>
      <div mix={accordion.root()}>
        {questions.map((item) => (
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
