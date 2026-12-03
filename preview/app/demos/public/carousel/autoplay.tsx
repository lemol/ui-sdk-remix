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
    <Carousel class="carousel carousel-cards" aria-label="Quotes" slidesPerPage="auto" loop defaultPlaying interval={4000}>
      <CarouselViewport class="carousel-viewport">
        <CarouselContent class="carousel-content">
          {quotes.map((quote, index) => (
            <CarouselItem key={quote} class="carousel-card" aria-label={`${index + 1} of ${quotes.length}`}>
              <blockquote>{quote}</blockquote>
            </CarouselItem>
          ))}
        </CarouselContent>
      </CarouselViewport>
      <div class="carousel-controls">
        <CarouselPrevious class="carousel-button" aria-label="Previous slides">
          ‹
        </CarouselPrevious>
        <CarouselPlayToggle class="carousel-play">{(state) => (state.playing ? "Pause" : "Play")}</CarouselPlayToggle>
        <CarouselNext class="carousel-button" aria-label="Next slides">
          ›
        </CarouselNext>
      </div>
    </Carousel>
  )
})
