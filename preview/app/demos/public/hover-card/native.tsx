import { clientEntry } from "remix/component"
import { hoverCard } from "ui-sdk-remix/hover-card/native"

export const NativeHoverCardDemo = clientEntry(import.meta.url, function NativeHoverCardDemo() {
  return () => (
    <div>
      Built on the work of{" "}
      <hoverCard.Context>
        {/* The browser shows the card when the pointer rests on the link or the keyboard reaches it. */}
        <a href="https://en.wikipedia.org/wiki/Ada_Lovelace" mix={hoverCard.trigger()}>
          @ada
        </a>
        <div mix={hoverCard.content({ sideOffset: 8 })}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <span class="initials" aria-hidden="true">
              AL
            </span>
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
