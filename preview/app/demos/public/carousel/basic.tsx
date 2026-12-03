import { clientEntry } from "remix/component"
import {
  Carousel,
  CarouselContent,
  CarouselIndicator,
  CarouselIndicatorGroup,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  CarouselViewport,
} from "ui-sdk-remix/carousel"

const places = [
  { name: "Lisbon", note: "Trams and tiled façades", colors: ["#f97316", "#facc15"] },
  { name: "Luanda", note: "The Marginal at sunset", colors: ["#ec4899", "#8b5cf6"] },
  { name: "Reykjavík", note: "Northern lights in winter", colors: ["#14b8a6", "#1e3a8a"] },
  { name: "Kyoto", note: "Temples among maples", colors: ["#ef4444", "#7c2d12"] },
  { name: "Cape Town", note: "Table Mountain at dawn", colors: ["#0ea5e9", "#22c55e"] },
]

export const CarouselDemo = clientEntry(import.meta.url, function CarouselDemo() {
  return () => (
    <Carousel class="carousel" aria-label="Places" loop>
      <CarouselViewport class="carousel-viewport">
        <CarouselContent class="carousel-content">
          {places.map((place, index) => (
            <CarouselItem
              key={place.name}
              class="carousel-item"
              aria-label={`${index + 1} of ${places.length}`}
              style={`--from: ${place.colors[0]}; --to: ${place.colors[1]}`}
            >
              <span class="carousel-title">{place.name}</span>
              <span class="carousel-note">{place.note}</span>
            </CarouselItem>
          ))}
        </CarouselContent>
      </CarouselViewport>
      <div class="carousel-controls">
        <CarouselPrevious class="carousel-button" aria-label="Previous slide">
          ‹
        </CarouselPrevious>
        <CarouselIndicatorGroup class="carousel-indicators">
          {places.map((place, index) => (
            <CarouselIndicator key={place.name} class="carousel-indicator" page={index + 1} aria-label={place.name} />
          ))}
        </CarouselIndicatorGroup>
        <CarouselNext class="carousel-button" aria-label="Next slide">
          ›
        </CarouselNext>
      </div>
    </Carousel>
  )
})
