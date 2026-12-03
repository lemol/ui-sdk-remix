import { clientEntry } from "remix/component"
import { ScrollArea, ScrollAreaContent, ScrollAreaScrollbar, ScrollAreaThumb, ScrollAreaViewport } from "ui-sdk-remix/scroll-area"

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

// A release every two weeks, newest first.
const releases = Array.from({ length: 24 }, (_, index) => {
  const date = new Date(Date.UTC(2026, 10, 30) - index * 14 * 86_400_000)
  return { version: `v3.${23 - index}.0`, date: `${months[date.getUTCMonth()]} ${date.getUTCDate()}` }
})

export const ScrollAreaDemo = clientEntry(import.meta.url, function ScrollAreaDemo() {
  return () => (
    <ScrollArea class="scroll-area">
      <ScrollAreaViewport class="scroll-area-viewport" tabIndex={0} aria-label="Releases">
        <ScrollAreaContent class="scroll-area-content">
          <p class="scroll-area-heading">Releases</p>
          <ul class="scroll-area-list">
            {releases.map((release) => (
              <li key={release.version}>
                <span>{release.version}</span>
                <span class="scroll-area-muted">{release.date}</span>
              </li>
            ))}
          </ul>
        </ScrollAreaContent>
      </ScrollAreaViewport>
      <ScrollAreaScrollbar class="scroll-area-scrollbar">
        <ScrollAreaThumb class="scroll-area-thumb" />
      </ScrollAreaScrollbar>
    </ScrollArea>
  )
})
