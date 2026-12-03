import { clientEntry } from "remix/component"
import { ScrollArea, ScrollAreaContent, ScrollAreaScrollbar, ScrollAreaThumb, ScrollAreaViewport } from "ui-sdk-remix/scroll-area"

const swatches = [12, 32, 48, 90, 150, 175, 200, 225, 260, 290, 320, 345]

export const ScrollAreaHorizontal = clientEntry(import.meta.url, function ScrollAreaHorizontal() {
  return () => (
    <ScrollArea class="scroll-area scroll-area-wide">
      <ScrollAreaViewport class="scroll-area-viewport" tabIndex={0} aria-label="Palette">
        <ScrollAreaContent class="scroll-area-content scroll-area-row">
          {swatches.map((hue) => (
            <figure key={hue} class="scroll-area-swatch">
              <span style={`background: hsl(${hue} 70% 60%)`} />
              <figcaption>{hue}°</figcaption>
            </figure>
          ))}
        </ScrollAreaContent>
      </ScrollAreaViewport>
      <ScrollAreaScrollbar class="scroll-area-scrollbar" orientation="horizontal">
        <ScrollAreaThumb class="scroll-area-thumb" />
      </ScrollAreaScrollbar>
    </ScrollArea>
  )
})
