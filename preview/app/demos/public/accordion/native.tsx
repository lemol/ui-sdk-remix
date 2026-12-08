import { clientEntry } from "remix/component"
import { accordion } from "ui-sdk-remix/accordion/native"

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

export const NativeAccordionDemo = clientEntry(import.meta.url, function NativeAccordionDemo() {
  return () => (
    <accordion.Context defaultValue={["shipping"]}>
      <div mix={accordion.root()}>
        {questions.map((item) => (
          // Each item is a <details>. They share a name, so the browser keeps one open at a time.
          <accordion.ItemContext key={item.value} value={item.value}>
            <details mix={accordion.item()}>
              <summary mix={accordion.trigger()}>
                <h3 mix={accordion.header()}>{item.question}</h3>
              </summary>
              <div mix={accordion.panel()}>
                <p>{item.answer}</p>
              </div>
            </details>
          </accordion.ItemContext>
        ))}
      </div>
    </accordion.Context>
  )
})
