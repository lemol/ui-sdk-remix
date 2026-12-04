import { clientEntry, css, type Handle } from "remix/component"
import { drawer } from "ui-sdk-remix/drawer"

const grip = css({ alignSelf: "center", width: "3rem" })
const hint = css({ margin: 0, color: "var(--ui-muted-foreground)" })

const queue = ["Blue in Green", "So What", "Freddie Freeloader", "All Blues", "Flamenco Sketches"]

export const DrawerMixins = clientEntry(import.meta.url, function DrawerMixins(handle: Handle) {
  let expanded = false

  return () => (
    <drawer.Context snapPoints={["11rem", "content"]}>
      <div
        mix={drawer.onSnapPointChange((event) => {
          expanded = event.value === "content"
          handle.update()
        })}
      >
        <button mix={drawer.trigger()}>Up next</button>
        <div mix={drawer.backdrop()} />
        {/* The viewport is the full-screen layer the content sits in: the components write it for you. */}
        <div mix={drawer.viewport()}>
          <div mix={drawer.content()}>
            <button mix={[grip, drawer.handle()]} aria-label="Resize the queue" />
            <h2 mix={drawer.title()}>Up next</h2>
            <p mix={[hint, drawer.description()]}>
              {expanded ? "The whole queue. Press the handle to peek again." : "Press or drag the handle to see the whole queue."}
            </p>
            <ol style={{ margin: 0 }}>
              {queue.map((track) => (
                <li key={track}>{track}</li>
              ))}
            </ol>
            <button mix={drawer.close()}>Close</button>
          </div>
        </div>
      </div>
    </drawer.Context>
  )
})
