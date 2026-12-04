import { clientEntry } from "remix/component"
import { scrollArea } from "ui-sdk-remix/scroll-area"

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

// A release every two weeks, newest first.
const releases = Array.from({ length: 24 }, (_, index) => {
  const date = new Date(Date.UTC(2026, 10, 30) - index * 14 * 86_400_000)
  return { version: `v3.${23 - index}.0`, date: `${months[date.getUTCMonth()]} ${date.getUTCDate()}` }
})

export const ScrollAreaDemo = clientEntry(import.meta.url, function ScrollAreaDemo() {
  return () => (
    <scrollArea.Context>
      <div style={{ width: "16rem", height: "15rem" }} mix={scrollArea.root()}>
        <div tabIndex={0} aria-label="Releases" mix={scrollArea.viewport()}>
          <div mix={scrollArea.content()}>
            <strong>Releases</strong>
            <ul>
              {releases.map((release) => (
                <li key={release.version}>
                  {release.version}, {release.date}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div mix={scrollArea.scrollbar()}>
          <div mix={scrollArea.thumb()} />
        </div>
      </div>
    </scrollArea.Context>
  )
})
