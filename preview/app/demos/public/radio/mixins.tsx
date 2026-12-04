import { clientEntry, css, on, type Handle } from "remix/component"
import { radioGroup } from "ui-sdk-remix/radio"

const speeds = [
  { value: "standard", label: "Standard", detail: "4–6 business days" },
  { value: "express", label: "Express", detail: "2 business days" },
  { value: "overnight", label: "Overnight", detail: "Order by 5 pm" },
]

const option = css({
  display: "flex",
  alignItems: "center",
  gap: "0.5rem",
  "& small": { color: "var(--ui-muted-foreground)" },
})

export const RadioMixins = clientEntry(import.meta.url, function RadioMixins(handle: Handle) {
  let last = "None yet"
  let submitted = ""

  return () => (
    <form
      style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}
      mix={on("submit", (event) => {
        event.preventDefault()
        submitted = new URLSearchParams(new FormData(event.currentTarget) as never).toString()
        handle.update()
      })}
    >
      <radioGroup.Context name="shipping" defaultValue="standard">
        <div
          aria-label="Shipping speed"
          mix={[
            radioGroup.group(),
            radioGroup.onValueChange((event) => {
              last = `${String(event.value)}, by ${event.reason} from the ${event.source}`
              handle.update()
            }),
          ]}
        >
          {speeds.map((speed) => (
            <radioGroup.RootContext key={speed.value} value={speed.value}>
              <label mix={option}>
                <button mix={radioGroup.root()}>
                  <span mix={radioGroup.indicator()} />
                </button>
                <input mix={radioGroup.input({ value: speed.value })} />
                {speed.label} <small>{speed.detail}</small>
              </label>
            </radioGroup.RootContext>
          ))}
        </div>
      </radioGroup.Context>
      <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
        <button type="submit">Continue</button>
        <output>{submitted}</output>
      </div>
      <p>
        <small>Last change: {last}</small>
      </p>
    </form>
  )
})
