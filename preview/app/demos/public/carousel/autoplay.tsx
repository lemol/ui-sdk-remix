import { clientEntry } from "remix/component"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPlayToggle,
  CarouselPrevious,
  CarouselViewport,
} from "ui-sdk-remix/carousel"

const quotes = [
  "Simple things should be simple, complex things should be possible.",
  "Make it work, make it right, make it fast.",
  "The best code is no code at all.",
  "Programs must be written for people to read.",
  "Premature optimization is the root of all evil.",
  "Talk is cheap. Show me the code.",
]

export const CarouselAutoplay = clientEntry(import.meta.url, function CarouselAutoplay() {
  return () => (
    <Carousel aria-label="Quotes" slidesPerPage="auto" loop defaultPlaying interval={4000}>
      <CarouselPrevious aria-label="Previous slides" />
      <CarouselViewport>
        <CarouselContent>
          {quotes.map((quote, index) => (
            <CarouselItem key={quote} aria-label={`${index + 1} of ${quotes.length}`} style={{ flexBasis: "10rem" }}>
              <blockquote style={{ height: "100%", margin: 0, padding: "1rem", border: "1px solid var(--ui-border)" }}>
                “{quote}”
              </blockquote>
            </CarouselItem>
          ))}
        </CarouselContent>
      </CarouselViewport>
      <CarouselNext aria-label="Next slides" />
      <div style={{ gridColumn: 2, justifySelf: "center" }}>
        <CarouselPlayToggle>{(state) => (state.playing ? "Pause" : "Play")}</CarouselPlayToggle>
      </div>
    </Carousel>
  )
})
