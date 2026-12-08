import { on, type Handle } from "remix/component"
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
  createPopoverController,
  popover,
} from "../../../src/native/popover.ts"
import { Tooltip, TooltipContent, TooltipTrigger, tooltip } from "../../../src/native/tooltip.ts"
import { log, mount } from "./mount.tsx"

const box = { position: "absolute", width: "120px", height: "30px" } as const
const panel = { width: "200px", height: "100px", padding: "0", border: "0" } as const

/** A popover from mixins, reporting its changes as events. */
function MixinPopover() {
  return () => (
    <section
      mix={popover.onOpenChange((event) => {
        log(`popover:${String(event.value)}:${event.reason}:${event.source}:${event.cause?.type}`)
      })}
    >
      <popover.Context onOpenChangeComplete={(open) => log(`popover-complete:${open}`)}>
        <button mix={popover.trigger()} style={{ ...box, left: "300px", top: "100px" }}>
          Filters
        </button>
        <div mix={popover.content({ side: "bottom", align: "start", sideOffset: 8 })} style={panel}>
          <h2 mix={popover.title()}>Filter by</h2>
          <p mix={popover.description()}>Pick what to show.</p>
          <input aria-label="Search filters" />
          <button mix={popover.close()}>Apply</button>
        </div>
      </popover.Context>
    </section>
  )
}

/** Component parts, near the bottom edge so the popover flips. */
function ComponentPopover() {
  return () => (
    <Popover>
      <PopoverTrigger style={{ ...box, left: "300px", top: "560px" }}>Low</PopoverTrigger>
      <PopoverContent style={panel}>
        <PopoverTitle>Low popover</PopoverTitle>
        <PopoverDescription>Flips above its trigger.</PopoverDescription>
        <PopoverClose>Close low</PopoverClose>
      </PopoverContent>
    </Popover>
  )
}

/** A popover whose dismissal a listener refuses until it's unlocked. */
function LockedPopover(handle: Handle) {
  let locked = true
  return () => (
    <div
      mix={popover.onOpenChange((event) => {
        if (!event.value && locked) {
          log(`locked:prevented:${event.reason}`)
          event.preventDefault()
        }
      })}
    >
      <popover.Context>
        <button mix={popover.trigger()} style={{ ...box, left: "20px", top: "200px" }}>
          Open locked
        </button>
        <div aria-label="Locked" mix={popover.content({ side: "right" })} style={panel}>
          <button mix={popover.close()}>Try to close</button>
          <button
            mix={on("click", () => {
              locked = false
              void handle.update()
            })}
          >
            Unlock
          </button>
        </div>
      </popover.Context>
    </div>
  )
}

/** A popover the app controls, which only its parts close. */
function ControlledPopover(handle: Handle) {
  let open = false
  return () => (
    <div>
      <button
        mix={on("click", () => {
          open = !open
          void handle.update()
        })}
        style={{ ...box, left: "500px", top: "200px" }}
      >
        Toggle controlled
      </button>
      <output data-testid="controlled-open">{String(open)}</output>
      <popover.Context
        open={open}
        dismissible={false}
        onOpenChange={(next, details) => {
          log(`controlled:${next}:${details.reason}`)
          open = next
          void handle.update()
        }}
      >
        <div aria-label="Controlled" mix={popover.content()} style={panel}>
          <button mix={popover.close()}>Close controlled</button>
        </div>
      </popover.Context>
    </div>
  )
}

const remote = createPopoverController<{ row: string }>()

declare global {
  /** Aborts the signal the last "Row three" press opened the rows' popover with. */
  var abortRow: (() => void) | undefined
}

/** One popover for many triggers, each with its payload, outside the Context. */
function Rows() {
  return () => (
    <div>
      <button mix={popover.trigger({ controller: remote, payload: { row: "one" } })} style={{ ...box, left: "20px", top: "400px" }}>
        Row one
      </button>
      <button mix={popover.trigger({ controller: remote, payload: { row: "two" } })} style={{ ...box, left: "420px", top: "400px" }}>
        Row two
      </button>
      {/* Not a trigger part: the controller opens the popover against it. */}
      <button
        mix={on("click", async (event) => {
          const aborter = new AbortController()
          globalThis.abortRow = () => aborter.abort()
          const result = await remote.open({
            anchor: event.target as HTMLElement,
            payload: { row: "three" },
            signal: aborter.signal,
          })
          log(`row:${result.reason}:${result.returnValue ?? ""}`)
        })}
        style={{ ...box, left: "820px", top: "400px" }}
      >
        Row three
      </button>
      <popover.Context controller={remote}>
        <RowContent />
      </popover.Context>
    </div>
  )
}

function RowContent(handle: Handle) {
  return () => {
    const payload = popover.read(handle).state.payload as { row: string } | undefined
    return (
      <div aria-label="Row" mix={popover.content({ align: "start" })} style={panel}>
        <p data-testid="row-payload">{payload?.row ?? "none"}</p>
        <button mix={on("click", () => void remote.close({ returnValue: "saved" }))}>Save row</button>
      </div>
    )
  }
}

/** A tooltip from mixins, quick to open so a test can wait for it. */
function MixinTooltip() {
  return () => (
    <section
      mix={tooltip.onOpenChange((event) => {
        log(`tooltip:${String(event.value)}:${event.reason}:${event.cause?.type}`)
      })}
    >
      <tooltip.Context delay={50}>
        <button mix={tooltip.trigger()} style={{ ...box, left: "300px", top: "300px" }}>
          Save
        </button>
        <div mix={tooltip.content({ sideOffset: 6 })} style={{ ...panel, width: "80px", height: "24px" }}>
          Saves it
        </div>
      </tooltip.Context>
    </section>
  )
}

/** Component parts: a tooltip that names an icon button, and one that's off. */
function ComponentTooltips() {
  return () => (
    <section>
      <Tooltip type="label" delay={50}>
        <TooltipTrigger style={{ ...box, left: "600px", top: "300px", width: "30px" }}>+</TooltipTrigger>
        <TooltipContent side="bottom" style={{ ...panel, width: "60px", height: "24px" }}>
          Add row
        </TooltipContent>
      </Tooltip>
      <Tooltip disabled delay={50}>
        <TooltipTrigger style={{ ...box, left: "650px", top: "300px", width: "60px" }}>Muted</TooltipTrigger>
        <TooltipContent data-testid="muted-tip" style={{ ...panel, width: "60px", height: "24px" }}>
          Never shown
        </TooltipContent>
      </Tooltip>
    </section>
  )
}

mount(
  <main>
    <MixinTooltip />
    <ComponentTooltips />
    <MixinPopover />
    <ComponentPopover />
    <LockedPopover />
    <ControlledPopover />
    <Rows />
  </main>,
)
