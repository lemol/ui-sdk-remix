import { clientEntry, type Handle } from "remix/component"
import { Rating, RatingItem } from "ui-sdk-remix/rating"

const labels = ["Terrible", "Poor", "Okay", "Good", "Excellent"]

export const RatingDemo = clientEntry(import.meta.url, function RatingDemo(handle: Handle) {
  let value: number | null = 3

  return () => (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.5rem" }}>
      <span id="rating-demo-label">How was your stay?</span>
      <Rating
        name="stay"
        aria-labelledby="rating-demo-label"
        value={value}
        onValueChange={(next) => {
          value = next
          handle.update()
        }}
      >
        <RatingItem />
      </Rating>
      <output>{value ? labels[value - 1] : "Not rated"}</output>
    </div>
  )
})
