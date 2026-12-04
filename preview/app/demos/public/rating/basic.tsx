import { clientEntry, type Handle } from "remix/component"
import { rating } from "ui-sdk-remix/rating"

const labels = ["Terrible", "Poor", "Okay", "Good", "Excellent"]

export const RatingDemo = clientEntry(import.meta.url, function RatingDemo(handle: Handle) {
  let value: number | null = 3

  return () => (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.5rem" }}>
      <span id="rating-demo-label">How was your stay?</span>
      <rating.Context name="stay" value={value}>
        <div
          aria-labelledby="rating-demo-label"
          mix={[
            rating.root(),
            rating.onValueChange((event) => {
              value = event.value
              handle.update()
            }),
          ]}
        >
          {/* One item per star; core's stylesheet draws the star from its --rating-fill. */}
          {[1, 2, 3, 4, 5].map((index) => (
            <span key={index} mix={rating.item({ index })}>
              <button mix={rating.radio({ value: String(index) })} />
              <input mix={rating.input({ value: String(index) })} />
            </span>
          ))}
        </div>
      </rating.Context>
      <output>{value ? labels[value - 1] : "Not rated"}</output>
    </div>
  )
})
