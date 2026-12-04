import { clientEntry } from "remix/component"
import { timeline } from "ui-sdk-remix/timeline"

const releases = [
  { value: "alpha", status: "complete", title: "Alpha", time: "2026-03" , when: "March" },
  { value: "beta", status: "complete", title: "Beta", time: "2026-07", when: "July" },
  { value: "rc", status: "current", title: "Release candidate", time: "2026-11", when: "November" },
  { value: "stable", status: "upcoming", title: "1.0", time: "2027-01", when: "January" },
] as const

export const TimelineHorizontal = clientEntry(import.meta.url, function TimelineHorizontal() {
  return () => (
    <timeline.Context orientation="horizontal">
      <div aria-label="Release plan" mix={timeline.root()}>
        {releases.map((release) => (
          <timeline.ItemContext key={release.value} value={release.value} status={release.status}>
            <div mix={timeline.item()}>
              <div mix={timeline.marker()} />
              <div mix={timeline.connector()} />
              <div mix={timeline.title()}>{release.title}</div>
              <time dateTime={release.time} mix={timeline.time()}>
                {release.when}
              </time>
            </div>
          </timeline.ItemContext>
        ))}
      </div>
    </timeline.Context>
  )
})
