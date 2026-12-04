import { clientEntry, type Handle } from "remix/component"
import { carousel } from "ui-sdk-remix/carousel"

const quotes = [
  "Simple things should be simple, complex things should be possible.",
  "Make it work, make it right, make it fast.",
  "The best code is no code at all.",
  "Programs must be written for people to read.",
  "Premature optimization is the root of all evil.",
  "Talk is cheap. Show me the code.",
]

/** The toggle's label, read from the nearest carousel: it renders again when `playing` changes. */
function PlayLabel(handle: Handle) {
  return () => (carousel.read(handle).slotState("play-toggle").playing ? "Pause" : "Play")
}

export const CarouselAutoplay = clientEntry(import.meta.url, function CarouselAutoplay() {
  return () => (
    <carousel.Context slidesPerPage="auto" loop defaultPlaying interval={4000}>
      <div mix={carousel.root()} aria-label="Quotes">
        <button mix={carousel.previous()} aria-label="Previous slides" />
        <div mix={carousel.viewport()}>
          <div mix={carousel.content()}>
            {quotes.map((quote, index) => (
              <div
                key={quote}
                mix={carousel.item()}
                aria-label={`${index + 1} of ${quotes.length}`}
                style={{ flexBasis: "10rem" }}
              >
                <blockquote style={{ height: "100%", margin: 0, padding: "1rem", border: "1px solid var(--ui-border)" }}>
                  “{quote}”
                </blockquote>
              </div>
            ))}
          </div>
        </div>
        <button mix={carousel.next()} aria-label="Next slides" />
        <div style={{ gridColumn: 2, justifySelf: "center" }}>
          <button mix={carousel.playToggle()}>
            <PlayLabel />
          </button>
        </div>
      </div>
    </carousel.Context>
  )
})
