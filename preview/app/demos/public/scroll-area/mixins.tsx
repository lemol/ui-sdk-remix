import { clientEntry, css, type Handle } from "remix/component"
import { button } from "ui-sdk-remix/button"
import { createScrollAreaController, scrollArea } from "ui-sdk-remix/scroll-area"

const runtimes = ["Bun", "Node", "Deno", "Bun canary", "Node LTS", "Workers"]
const targets = Array.from({ length: 16 }, (_, index) => `target-${index + 1}`)

/** A made-up build time, in seconds, the same on every render. */
const seconds = (row: number, column: number) => 20 + ((row * 7 + column * 13) % 50)

const table = css({
  borderCollapse: "collapse",
  whiteSpace: "nowrap",
  fontVariantNumeric: "tabular-nums",
  "& :is(th, td)": { padding: "0.25rem 0.75rem", textAlign: "start" },
  "& thead th": {
    position: "sticky",
    top: 0,
    background: "var(--ui-background)",
    boxShadow: "inset 0 -1px var(--ui-border)",
  },
})

/** Where the view is, read from the nearest scroll area, and a way back. */
function Position(handle: Handle<{ controller: ReturnType<typeof createScrollAreaController> }>) {
  return () => {
    const state = scrollArea.read(handle).slotState("root")
    return (
      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
        <button.Context
          disabled={state.atStart}
          action={() => handle.props.controller.scrollToStart({ behavior: "smooth" })}
        >
          <button mix={button.root()}>Back to the top</button>
        </button.Context>
        <small>{state.atEnd ? "That’s every target." : "Scroll for more targets."}</small>
      </div>
    )
  }
}

export const ScrollAreaMixins = clientEntry(import.meta.url, function ScrollAreaMixins(_handle: Handle) {
  const controller = createScrollAreaController()

  return () => (
    <scrollArea.Context controller={controller} type="always">
      <div style={{ display: "grid", gap: "0.75rem" }}>
        <div style={{ width: "18rem", height: "14rem" }} mix={scrollArea.root()}>
          <div tabIndex={0} aria-label="Build times" mix={scrollArea.viewport()}>
            <div mix={scrollArea.content()}>
              <table mix={table}>
                <thead>
                  <tr>
                    <th>Target</th>
                    {runtimes.map((runtime) => (
                      <th key={runtime}>{runtime}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {targets.map((target, row) => (
                    <tr key={target}>
                      <th>{target}</th>
                      {runtimes.map((runtime, column) => (
                        <td key={runtime}>{seconds(row, column)} s</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          {(["vertical", "horizontal"] as const).map((orientation) => (
            // Two scrollbars: each one's id tells core's parts apart.
            <div key={orientation} mix={scrollArea.scrollbar({ orientation, id: orientation })}>
              <div mix={scrollArea.thumb({ orientation, id: orientation })} />
            </div>
          ))}
          <div mix={scrollArea.corner()} />
        </div>
        <Position controller={controller} />
      </div>
    </scrollArea.Context>
  )
})
