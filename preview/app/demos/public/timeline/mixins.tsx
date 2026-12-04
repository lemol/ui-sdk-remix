import { clientEntry, type Handle } from "remix/component"
import { button } from "ui-sdk-remix/button"
import { timeline } from "ui-sdk-remix/timeline"

type Activity = { value: string; title: string; time: string; when: string; text: string }

const recent: Activity[] = [
  { value: "deploy-42", title: "Deployed to production", time: "2026-12-03T10:24", when: "Today, 10:24", text: "Ada promoted preview #42." },
  { value: "review-41", title: "Review approved", time: "2026-12-03T09:02", when: "Today, 9:02", text: "Grace approved “Mixins for every part”." },
  { value: "push-40", title: "Pushed 3 commits", time: "2026-12-02T17:45", when: "Yesterday, 17:45", text: "Linus pushed to main." },
]

const older: Activity[] = [
  { value: "issue-39", title: "Issue closed", time: "2026-12-01T12:10", when: "Dec 1, 12:10", text: "“Hydration warning in the dialog” is fixed." },
  { value: "tag-38", title: "Tagged v0.4.0", time: "2026-11-30T16:00", when: "Nov 30, 16:00", text: "Release notes are on the changelog." },
]

export const TimelineMixins = clientEntry(import.meta.url, function TimelineMixins(handle: Handle) {
  let events = recent
  let busy = false

  async function loadOlder() {
    busy = true
    handle.update()
    await new Promise((resolve) => setTimeout(resolve, 600))
    events = [...recent, ...older]
    busy = false
    handle.update()
  }

  return () => (
    <div style={{ display: "grid", justifyItems: "start", gap: "0.75rem" }}>
      <timeline.Context feed busy={busy}>
        <div aria-label="Project activity" mix={timeline.root()}>
          {events.map((event) => (
            <timeline.ItemContext key={event.value} value={event.value}>
              <article mix={timeline.item()}>
                <span mix={timeline.marker()} />
                <span mix={timeline.connector()} />
                <h4 style={{ margin: 0 }} mix={timeline.title()}>
                  {event.title}
                </h4>
                <time dateTime={event.time} mix={timeline.time()}>
                  {event.when}
                </time>
                <p style={{ margin: 0 }} mix={timeline.description()}>
                  {event.text}
                </p>
              </article>
            </timeline.ItemContext>
          ))}
        </div>
      </timeline.Context>
      {events.length < recent.length + older.length && (
        <button.Context action={loadOlder}>
          <button mix={button.root()}>{busy ? "Loading…" : "Load older activity"}</button>
        </button.Context>
      )}
    </div>
  )
})
