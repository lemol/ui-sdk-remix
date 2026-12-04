import { clientEntry } from "remix/component"
import { ScrollArea, ScrollAreaContent, ScrollAreaScrollbar, ScrollAreaThumb, ScrollAreaViewport } from "ui-sdk-remix/scroll-area"

const swatches = [12, 32, 48, 90, 150, 175, 200, 225, 260, 290, 320, 345]

export const ScrollAreaHorizontal = clientEntry(import.meta.url, function ScrollAreaHorizontal() {
  return () => (
    <ScrollArea style={{ width: "min(100%, 26rem)" }}>
      <ScrollAreaViewport tabIndex={0} aria-label="Palette">
        <ScrollAreaContent style={{ display: "flex", gap: "0.75rem", width: "max-content" }}>
          {swatches.map((hue) => (
            <figure key={hue} style={{ display: "grid", gap: "0.375rem", margin: 0, textAlign: "center" }}>
              <span style={{ width: "4.5rem", height: "4.5rem", background: `hsl(${hue} 70% 60%)` }} />
              <figcaption>{hue}°</figcaption>
            </figure>
          ))}
        </ScrollAreaContent>
      </ScrollAreaViewport>
      <ScrollAreaScrollbar orientation="horizontal">
        <ScrollAreaThumb />
      </ScrollAreaScrollbar>
    </ScrollArea>
  )
})
