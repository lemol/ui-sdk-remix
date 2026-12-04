import { clientEntry } from "remix/component"
import { avatar } from "ui-sdk-remix/avatar"
import { hoverCard } from "ui-sdk-remix/hover-card"

export const HoverCardDemo = clientEntry(import.meta.url, function HoverCardDemo() {
  return () => (
    <div>
      Built on the work of{" "}
      <hoverCard.Context>
        <a href="https://en.wikipedia.org/wiki/Ada_Lovelace" mix={hoverCard.trigger()}>
          @ada
        </a>
        <div mix={hoverCard.content({ sideOffset: 8 })}>
          <div mix={hoverCard.arrow()} />
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <avatar.Context>
              <span mix={avatar.root()} aria-hidden="true">
                <span mix={avatar.fallback()}>AL</span>
              </span>
            </avatar.Context>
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
        </div>
      </hoverCard.Context>
      , who saw what computers could be.
    </div>
  )
})
