import { clientEntry, type Handle } from "remix/component"
import { rating } from "ui-sdk-remix/rating/native"

const labels = ["Terrible", "Poor", "Okay", "Good", "Excellent"]

export const NativeRatingDemo = clientEntry(import.meta.url, function NativeRatingDemo(handle: Handle) {
  let value: number | null = 3

  return () => (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.5rem" }}>
      <span id="native-rating-demo-label">How was your stay?</span>
      <rating.Context value={value}>
        <fieldset
          aria-labelledby="native-rating-demo-label"
          mix={[
            rating.root(),
            rating.onValueChange((event) => {
              value = event.value
              handle.update()
            }),
          ]}
        >
          {/* One radio per star, in a label the stylesheet draws as a star. */}
          {[1, 2, 3, 4, 5].map((star) => (
            <label key={star}>
              <input
                type="radio"
                name="stay"
                value={star}
                aria-label={star === 1 ? "1 star" : `${star} stars`}
                defaultChecked={star === value}
              />
            </label>
          ))}
        </fieldset>
      </rating.Context>
      <output>{value ? labels[value - 1] : "Not rated"}</output>
    </div>
  )
})
