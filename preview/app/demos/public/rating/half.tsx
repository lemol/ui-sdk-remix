import { clientEntry } from "remix/component"
import { rating, ratingItemValues } from "ui-sdk-remix/rating"

export const RatingHalf = clientEntry(import.meta.url, function RatingHalf() {
  return () => (
    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
      <rating.Context defaultValue={4.5} step={0.5} readOnly>
        <div aria-label="Average rating" mix={rating.root()}>
          {[1, 2, 3, 4, 5].map((index) => (
            <span key={index} mix={rating.item({ index })}>
              {/* With a step of 0.5, each star holds two radios: its half and its whole. */}
              {ratingItemValues(index, 0.5).map((score) => [
                <button key={`radio-${score}`} mix={rating.radio({ value: String(score) })} />,
                <input key={`input-${score}`} mix={rating.input({ value: String(score) })} />,
              ])}
            </span>
          ))}
        </div>
      </rating.Context>
      <span>
        <strong>4.5</strong> from 128 reviews
      </span>
    </div>
  )
})
