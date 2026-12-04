import { clientEntry } from "remix/component"
import { carousel } from "ui-sdk-remix/carousel"

const places = [
  { name: "Lisbon", note: "Trams and tiled façades", colors: ["#f97316", "#facc15"] },
  { name: "Luanda", note: "The Marginal at sunset", colors: ["#ec4899", "#8b5cf6"] },
  { name: "Reykjavík", note: "Northern lights in winter", colors: ["#14b8a6", "#1e3a8a"] },
  { name: "Kyoto", note: "Temples among maples", colors: ["#ef4444", "#7c2d12"] },
  { name: "Cape Town", note: "Table Mountain at dawn", colors: ["#0ea5e9", "#22c55e"] },
]

export const CarouselDemo = clientEntry(import.meta.url, function CarouselDemo() {
  return () => (
    <carousel.Context loop>
      <div mix={carousel.root()} aria-label="Places">
        <button mix={carousel.previous()} aria-label="Previous slide" />
        <div mix={carousel.viewport()}>
          <div mix={carousel.content()}>
            {places.map((place, index) => (
              <div key={place.name} mix={carousel.item()} aria-label={`${index + 1} of ${places.length}`}>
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
              </div>
            ))}
          </div>
        </div>
        <button mix={carousel.next()} aria-label="Next slide" />
        <div mix={carousel.indicatorGroup()}>
          {places.map((place, index) => (
            <button key={place.name} mix={carousel.indicator({ page: index + 1 })} aria-label={place.name} />
          ))}
        </div>
      </div>
    </carousel.Context>
  )
})
