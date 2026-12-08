import { on, type Handle } from "remix/component"
import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
  accordion,
  createAccordionController,
} from "../../../src/native/accordion.ts"
import { Collapsible, CollapsiblePanel, CollapsibleTrigger, collapsible } from "../../../src/native/collapsible.ts"
import { log, mount } from "./mount.tsx"

/** A collapsible from mixins, reporting its changes as events. */
function MixinCollapsible(handle: Handle) {
  let locked = false
  return () => (
    <section
      mix={collapsible.onOpenChange((event) => {
        if (locked) {
          log("details:prevented")
          event.preventDefault()
          return
        }
        log(`details:${String(event.value)}:${event.reason}:${event.source}:${event.cause?.type}`)
      })}
    >
      <collapsible.Context onOpenChangeComplete={(open) => log(`details-complete:${open}`)}>
        <details data-testid="more" mix={collapsible.root()}>
          <summary mix={collapsible.trigger()}>More</summary>
          <div mix={collapsible.panel()}>More content</div>
        </details>
      </collapsible.Context>
      <button
        mix={on("click", () => {
          locked = !locked
          void handle.update()
        })}
      >
        {locked ? "Unlock details" : "Lock details"}
      </button>
    </section>
  )
}

/** Component parts, controlled by the app, and disabled on demand. */
function ControlledCollapsible(handle: Handle) {
  let open = true
  let disabled = false
  let follow = true
  return () => (
    <section>
      <Collapsible
        data-testid="controlled"
        open={open}
        disabled={disabled}
        onOpenChange={(next) => {
          log(`controlled:${next}`)
          if (follow) {
            open = next
            void handle.update()
          }
        }}
      >
        <CollapsibleTrigger>Controlled</CollapsibleTrigger>
        <CollapsiblePanel>Controlled content</CollapsiblePanel>
      </Collapsible>
      <button
        mix={on("click", () => {
          disabled = !disabled
          void handle.update()
        })}
      >
        Toggle disabled
      </button>
      <button
        mix={on("click", () => {
          follow = false
          void handle.update()
        })}
      >
        Stop following details
      </button>
    </section>
  )
}

const remote = createAccordionController<"a" | "b" | "c">()

/** An accordion from mixins: one item at a time, opened from outside too. */
function MixinAccordion() {
  return () => (
    <section
      mix={accordion.onValueChange((event) => {
        log(`accordion:${(event.value as string[]).join(",")}:${event.reason}:${event.cause?.type}`)
      })}
    >
      <accordion.Context defaultValue={["a"]} controller={remote}>
        <div mix={accordion.root()}>
          {(["a", "b", "c"] as const).map((value) => (
            <accordion.ItemContext key={value} value={value}>
              <details data-testid={`item-${value}`} mix={accordion.item({ disabled: value === "c" })}>
                <summary mix={accordion.trigger()}>
                  <h3 mix={accordion.header()}>Item {value}</h3>
                </summary>
                <div mix={accordion.panel()}>Panel {value}</div>
              </details>
            </accordion.ItemContext>
          ))}
        </div>
      </accordion.Context>
      <button mix={on("click", () => void remote.open("b"))}>Open b from outside</button>
    </section>
  )
}

/** Component parts: several open at once, and one that must stay open. */
function ComponentAccordions() {
  return () => (
    <section>
      <Accordion multiple defaultValue={["x"]}>
        {["x", "y"].map((value) => (
          <AccordionItem
            key={value}
            value={value}
            data-testid={`multi-${value}`}
            onOpenChange={(open, details) => log(`multi-item:${value}:${open}:${details.reason}:${details.source}`)}
          >
            <AccordionTrigger>
              <AccordionHeader>Multi {value}</AccordionHeader>
            </AccordionTrigger>
            <AccordionPanel>Multi panel {value}</AccordionPanel>
          </AccordionItem>
        ))}
      </Accordion>
      <Accordion collapsible={false} defaultValue={["p"]}>
        {["p", "q"].map((value) => (
          <AccordionItem key={value} value={value} data-testid={`fixed-${value}`}>
            <AccordionTrigger>Fixed {value}</AccordionTrigger>
            <AccordionPanel>Fixed panel {value}</AccordionPanel>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  )
}

mount(
  <main>
    <MixinCollapsible />
    <ControlledCollapsible />
    <MixinAccordion />
    <ComponentAccordions />
  </main>,
)
