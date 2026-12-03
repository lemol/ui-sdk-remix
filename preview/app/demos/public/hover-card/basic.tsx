import { clientEntry } from "remix/component"
import { HoverCard, HoverCardArrow, HoverCardContent, HoverCardTrigger } from "ui-sdk-remix/hover-card"

export const HoverCardDemo = clientEntry(import.meta.url, function HoverCardDemo() {
  return () => (
    <div class="hover-card-text">
      Built on the work of{" "}
      <HoverCard>
        <HoverCardTrigger class="hover-card-trigger" href="https://en.wikipedia.org/wiki/Ada_Lovelace">
          @ada
        </HoverCardTrigger>
        <HoverCardContent class="hover-card-content" sideOffset={8}>
          <HoverCardArrow class="hover-card-arrow" />
          <div class="hover-card-header">
            <span class="hover-card-avatar" aria-hidden="true">
              AL
            </span>
            <div>
              <strong>Ada Lovelace</strong>
              <span class="hover-card-handle">@ada</span>
            </div>
          </div>
          <p>Mathematician. Wrote the first program, for a machine that wasn't built yet.</p>
          <p class="hover-card-meta">
            <strong>1,815</strong> following · <strong>184k</strong> followers
          </p>
        </HoverCardContent>
      </HoverCard>
      , who saw what computers could be.
    </div>
  )
})
