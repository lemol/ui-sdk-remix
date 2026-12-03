import { clientEntry } from "remix/component"
import { Timeline, TimelineConnector, TimelineItem, TimelineMarker, TimelineTime, TimelineTitle } from "ui-sdk-remix/timeline"

const releases = [
  { value: "alpha", status: "complete", title: "Alpha", time: "2026-03" , when: "March" },
  { value: "beta", status: "complete", title: "Beta", time: "2026-07", when: "July" },
  { value: "rc", status: "current", title: "Release candidate", time: "2026-11", when: "November" },
  { value: "stable", status: "upcoming", title: "1.0", time: "2027-01", when: "January" },
] as const

export const TimelineHorizontal = clientEntry(import.meta.url, function TimelineHorizontal() {
  return () => (
    <Timeline class="timeline" orientation="horizontal" aria-label="Release plan">
      {releases.map((release) => (
        <TimelineItem key={release.value} class="timeline-item" value={release.value} status={release.status}>
          <TimelineMarker class="timeline-marker" />
          <TimelineConnector class="timeline-connector" />
          <div class="timeline-body">
            <TimelineTitle class="timeline-title">{release.title}</TimelineTitle>
            <TimelineTime class="timeline-time" dateTime={release.time}>
              {release.when}
            </TimelineTime>
          </div>
        </TimelineItem>
      ))}
    </Timeline>
  )
})
