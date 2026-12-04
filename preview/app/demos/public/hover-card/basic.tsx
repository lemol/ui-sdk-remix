import { clientEntry } from "remix/component"
import { Avatar, AvatarFallback } from "ui-sdk-remix/avatar"
import { HoverCard, HoverCardArrow, HoverCardContent, HoverCardTrigger } from "ui-sdk-remix/hover-card"

export const HoverCardDemo = clientEntry(import.meta.url, function HoverCardDemo() {
  return () => (
    <div>
      Built on the work of{" "}
      <HoverCard>
        <HoverCardTrigger href="https://en.wikipedia.org/wiki/Ada_Lovelace">@ada</HoverCardTrigger>
        <HoverCardContent sideOffset={8}>
          <HoverCardArrow />
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <Avatar aria-hidden="true">
              <AvatarFallback>AL</AvatarFallback>
            </Avatar>
            <div>
              <div>
                <strong>Ada Lovelace</strong>
              </div>
              <div>@ada</div>
            </div>
          </div>
          <div>Mathematician. Wrote the first program, for a machine that wasn't built yet.</div>
          <div>
            <strong>1,815</strong> following · <strong>184k</strong> followers
          </div>
        </HoverCardContent>
      </HoverCard>
      , who saw what computers could be.
    </div>
  )
})
