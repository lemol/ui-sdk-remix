import { clientEntry } from "remix/component"
import { scrollArea } from "ui-sdk-remix/scroll-area"

const swatches = [12, 32, 48, 90, 150, 175, 200, 225, 260, 290, 320, 345]

export const ScrollAreaHorizontal = clientEntry(import.meta.url, function ScrollAreaHorizontal() {
  return () => (
    <scrollArea.Context>
      <div style={{ width: "min(100%, 26rem)" }} mix={scrollArea.root()}>
        <div tabIndex={0} aria-label="Palette" mix={scrollArea.viewport()}>
          <div style={{ display: "flex", gap: "0.75rem", width: "max-content" }} mix={scrollArea.content()}>
            {swatches.map((hue) => (
              <figure key={hue} style={{ display: "grid", gap: "0.375rem", margin: 0, textAlign: "center" }}>
                <span style={{ width: "4.5rem", height: "4.5rem", background: `hsl(${hue} 70% 60%)` }} />
                <figcaption>{hue}°</figcaption>
              </figure>
            ))}
          </div>
        </div>
        <div mix={scrollArea.scrollbar({ orientation: "horizontal" })}>
          <div mix={scrollArea.thumb({ orientation: "horizontal" })} />
        </div>
      </div>
    </scrollArea.Context>
  )
})
