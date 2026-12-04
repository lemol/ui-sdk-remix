import { clientEntry } from "remix/component"
import { timeline } from "ui-sdk-remix/timeline"

const steps = [
  { value: "ordered", status: "complete", title: "Order placed", time: "2026-11-28T09:12", when: "Nov 28, 9:12", text: "We received your order #4821." },
  { value: "packed", status: "complete", title: "Packed", time: "2026-11-29T14:40", when: "Nov 29, 14:40", text: "Your items left our warehouse in Porto." },
  { value: "shipped", status: "current", title: "In transit", time: "2026-12-01T08:05", when: "Dec 1, 8:05", text: "The parcel is on its way to the local depot." },
  { value: "delivered", status: "upcoming", title: "Delivered", time: "2026-12-04", when: "Expected Dec 4", text: "Someone needs to sign for it." },
] as const

export const TimelineDemo = clientEntry(import.meta.url, function TimelineDemo() {
  return () => (
    <timeline.Context>
      <div aria-label="Order progress" mix={timeline.root()}>
        {steps.map((step) => (
          // The parts inside read the item's value and status from its context.
          <timeline.ItemContext key={step.value} value={step.value} status={step.status}>
            <div mix={timeline.item()}>
              <div mix={timeline.marker()} />
              <div mix={timeline.connector()} />
              <div mix={timeline.title()}>{step.title}</div>
              <time dateTime={step.time} mix={timeline.time()}>
                {step.when}
              </time>
              <div mix={timeline.description()}>{step.text}</div>
            </div>
          </timeline.ItemContext>
        ))}
      </div>
    </timeline.Context>
  )
})
