import { clientEntry } from "remix/component"
import { Rating, RatingItem } from "ui-sdk-remix/rating"

const star = "M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"

export const RatingHalf = clientEntry(import.meta.url, function RatingHalf() {
  return () => (
    <div class="rating-reviews">
      <Rating class="rating rating-small" defaultValue={4.5} step={0.5} readOnly aria-label="Average rating">
        <RatingItem class="rating-item">
          <svg class="rating-star" viewBox="0 0 24 24" aria-hidden="true">
            <path class="rating-star-empty" d={star} />
            <path class="rating-star-fill" d={star} />
          </svg>
        </RatingItem>
      </Rating>
      <span class="rating-summary">
        <strong>4.5</strong> from 128 reviews
      </span>
    </div>
  )
})
