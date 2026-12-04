import { clientEntry, css, on, type Handle } from "remix/component"
import { progress } from "ui-sdk-remix/progress"

const steps = [
  "Create a project",
  "Invite your team",
  "Connect a repository",
  "Deploy a preview",
]

const indicator = css({
  transition: "width 200ms",
  '[data-complete] &': { background: "oklch(0.62 0.15 150)" },
})

const list = css({ display: "grid", gap: "0.5rem", margin: 0, padding: 0, listStyle: "none" })

/** The percentage done, read from the nearest progress. */
function PercentText(handle: Handle) {
  return () => progress.read(handle).slotState("value").text
}

export const ProgressMixins = clientEntry(import.meta.url, function ProgressMixins(handle: Handle) {
  let done = new Set([steps[0]])

  return () => (
    <div style={{ display: "grid", gap: "1rem", width: "min(100%, 20rem)" }}>
      <progress.Context
        value={done.size}
        max={steps.length}
        getValueLabel={(value) => `${value} of ${steps.length} steps done`}
      >
        <div data-complete={done.size === steps.length || undefined} mix={progress.root()}>
          <span mix={progress.label()}>
            {done.size === steps.length ? "Your workspace is ready" : "Set up your workspace"}
          </span>
          <span mix={progress.value()}>
            <PercentText />
          </span>
          <div mix={progress.track()}>
            <div mix={[indicator, progress.indicator()]} />
          </div>
        </div>
      </progress.Context>
      <ul mix={list}>
        {steps.map((step) => (
          <li key={step}>
            <label style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <input
                type="checkbox"
                checked={done.has(step)}
                mix={on("change", (event) => {
                  if (event.currentTarget.checked) done.add(step)
                  else done.delete(step)
                  handle.update()
                })}
              />
              {step}
            </label>
          </li>
        ))}
      </ul>
    </div>
  )
})
