import { clientEntry } from "remix/component"
import { Rating, RatingItem } from "ui-sdk-remix/rating"

export const RatingHalf = clientEntry(import.meta.url, function RatingHalf() {
  return () => (
    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
      <Rating defaultValue={4.5} step={0.5} readOnly aria-label="Average rating">
        <RatingItem />
      </Rating>
      <span>
        <strong>4.5</strong> from 128 reviews
      </span>
    </div>
  )
})
