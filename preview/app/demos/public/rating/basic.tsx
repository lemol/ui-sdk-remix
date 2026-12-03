import { clientEntry, type Handle } from "remix/component"
import { Rating, RatingItem } from "ui-sdk-remix/rating"

const star = "M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"

const labels = ["Terrible", "Poor", "Okay", "Good", "Excellent"]

export const RatingDemo = clientEntry(import.meta.url, function RatingDemo(handle: Handle) {
  let value: number | null = 3

  return () => (
    <div class="rating-demo">
      <span class="rating-label" id="rating-demo-label">
        How was your stay?
      </span>
      <Rating
        class="rating"
        name="stay"
        aria-labelledby="rating-demo-label"
        value={value}
        onValueChange={(next) => {
          value = next
          handle.update()
        }}
      >
        <RatingItem class="rating-item">
          <svg class="rating-star" viewBox="0 0 24 24" aria-hidden="true">
            <path class="rating-star-empty" d={star} />
            <path class="rating-star-fill" d={star} />
          </svg>
        </RatingItem>
      </Rating>
      <output class="rating-output">{value ? labels[value - 1] : "Not rated"}</output>
    </div>
  )
})
