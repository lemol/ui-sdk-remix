import { clientEntry } from "remix/component"
import {
  Timeline,
  TimelineConnector,
  TimelineDescription,
  TimelineItem,
  TimelineMarker,
  TimelineTime,
  TimelineTitle,
} from "ui-sdk-remix/timeline"

const steps = [
  { value: "ordered", status: "complete", title: "Order placed", time: "2026-11-28T09:12", when: "Nov 28, 9:12", text: "We received your order #4821." },
  { value: "packed", status: "complete", title: "Packed", time: "2026-11-29T14:40", when: "Nov 29, 14:40", text: "Your items left our warehouse in Porto." },
  { value: "shipped", status: "current", title: "In transit", time: "2026-12-01T08:05", when: "Dec 1, 8:05", text: "The parcel is on its way to the local depot." },
  { value: "delivered", status: "upcoming", title: "Delivered", time: "2026-12-04", when: "Expected Dec 4", text: "Someone needs to sign for it." },
] as const

export const TimelineDemo = clientEntry(import.meta.url, function TimelineDemo() {
  return () => (
    <Timeline class="timeline" aria-label="Order progress">
      {steps.map((step) => (
        <TimelineItem key={step.value} class="timeline-item" value={step.value} status={step.status}>
          <TimelineMarker class="timeline-marker" />
          <TimelineConnector class="timeline-connector" />
          <div class="timeline-body">
            <TimelineTitle class="timeline-title">{step.title}</TimelineTitle>
            <TimelineTime class="timeline-time" dateTime={step.time}>
              {step.when}
            </TimelineTime>
            <TimelineDescription class="timeline-description">{step.text}</TimelineDescription>
          </div>
        </TimelineItem>
      ))}
    </Timeline>
  )
})
