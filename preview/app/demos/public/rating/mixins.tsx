import { clientEntry, css, type Handle } from "remix/component"
import { rating } from "ui-sdk-remix/rating"

const levels = ["Too easy", "Easy", "Just right", "Hard", "Too hard"]

const row = css({ display: "flex", alignItems: "center", gap: "0.75rem" })

/** What the score under the pointer, or else the current one, means: read from the nearest rating. */
function Level(handle: Handle) {
  return () => {
    const { highlighted, value } = rating.read(handle).slotState("root")
    const shown = highlighted ?? value
    return shown ? levels[shown - 1] : "Not rated"
  }
}

export const RatingMixins = clientEntry(import.meta.url, function RatingMixins(handle: Handle) {
  let last = "None yet"

  return () => (
    <rating.Context name="difficulty" deselectable>
      <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
        <div mix={row}>
          <div
            aria-label="Difficulty"
            mix={[
              rating.root(),
              rating.onValueChange((event) => {
                last = `${String(event.value)}, by ${event.reason}`
                handle.update()
              }),
            ]}
          >
            {[1, 2, 3, 4, 5].map((index) => (
              <span key={index} mix={rating.item({ index })}>
                <button mix={rating.radio({ value: String(index) })} />
                <input mix={rating.input({ value: String(index) })} />
              </span>
            ))}
          </div>
          <output>
            <Level />
          </output>
        </div>
        <small>Press the current score again to clear it. Last change: {last}</small>
      </div>
    </rating.Context>
  )
})
