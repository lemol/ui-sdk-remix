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
    <Carousel aria-label="Places" loop>
      <CarouselPrevious aria-label="Previous slide" />
      <CarouselViewport>
        <CarouselContent>
          {places.map((place, index) => (
            <CarouselItem key={place.name} aria-label={`${index + 1} of ${places.length}`}>
              {/* The slide's picture: a gradient, so the demo loads without a network. */}
              <div
                style={{
                  display: "grid",
                  alignContent: "end",
                  height: "13.75rem",
                  padding: "1.25rem",
                  background: `linear-gradient(135deg, ${place.colors[0]}, ${place.colors[1]})`,
                  color: "#fff",
                }}
              >
                <strong style={{ fontSize: "1.5rem" }}>{place.name}</strong>
                <span>{place.note}</span>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
      </CarouselViewport>
      <CarouselNext aria-label="Next slide" />
      <CarouselIndicatorGroup>
        {places.map((place, index) => (
          <CarouselIndicator key={place.name} page={index + 1} aria-label={place.name} />
        ))}
      </CarouselIndicatorGroup>
    </Carousel>
  )
})
