import { createChange, definePrimitive, type ChangeDetails } from "@ui-sdk/core"
import { tabs } from "@ui-sdk/core/tabs"
import { createRoot, on, type Handle, type RemixNode } from "remix/component"
import { Accordion, AccordionHeader, AccordionItem, AccordionPanel, AccordionTrigger } from "../../src/accordion.ts"
import { Button } from "../../src/button.ts"
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "../../src/collapsible.ts"
import { HandleScope, usePart, usePrimitive } from "../../src/primitive.tsx"
import { Tabs, TabsList, TabsPanel, TabsTab } from "../../src/tabs.ts"

declare global {
  var __UI_SDK_STRICT__: boolean | undefined
  var fixtureLog: string[]
}
globalThis.__UI_SDK_STRICT__ = true
globalThis.fixtureLog = []
const log = (entry: string) => globalThis.fixtureLog.push(entry)

// A primitive written by hand, rendered with usePrimitive and part mixins.
const disclosure = definePrimitive({
  name: "disclosure",
  options: { open: "boolean", defaultOpen: "boolean", onOpenChange: "callback" },
  state: (options: {
    open?: boolean
    defaultOpen?: boolean
    onOpenChange?: (open: boolean, details: ChangeDetails<"trigger-press">) => void
  }) => ({ open: options.open ?? options.defaultOpen ?? false }),
  sync: (options) => (options.open === undefined ? {} : { open: options.open }),
  api: (context) => {
    const change = createChange(context)
    return {
      toggle: (event?: Event) => change("open", !context.store.get().open, { reason: "trigger-press", event }),
    }
  },
  slots: (slot) => ({
    trigger: slot({
      attrs: (state) => ({ type: "button", "aria-expanded": String(state.open) }),
      press: ({ api }, event) => api.toggle(event),
    }),
    panel: slot({ present: (state) => state.open }),
  }),
})

function Disclosure(handle: Handle) {
  const box = usePrimitive(handle, disclosure, () => ({ onOpenChange: (open: boolean) => log(`disclosure:${open}`) }))
  return () => (
    <section data-testid="disclosure">
      <button mix={box.part("trigger")}>{box.state.open ? "Hide" : "Show"}</button>
      {box.present("panel") && <p mix={box.part("panel")}>Hand-written panel</p>}
    </section>
  )
}

function ControlledTabs(handle: Handle) {
  let value = "one"
  return () => (
    <section data-testid="controlled-tabs">
      <output>{value}</output>
      <Tabs
        value={value}
        onValueChange={(next) => {
          value = next as string
          handle.update()
        }}
      >
        <TabsList>
          <TabsTab value="one">One</TabsTab>
          <TabsTab value="two">Two</TabsTab>
          <TabsTab value="three" mix={on("click", (event) => event.preventDefault())}>
            Three (prevented)
          </TabsTab>
        </TabsList>
        <TabsPanel value="one">First</TabsPanel>
        <TabsPanel value="two">Second</TabsPanel>
        <TabsPanel value="three">Third</TabsPanel>
      </Tabs>
      <button
        data-testid="reset-tabs"
        mix={on("click", () => {
          value = "one"
          handle.update()
        })}
      >
        Reset
      </button>
    </section>
  )
}

// A root written by hand, shared with library parts and a part written by hand.
function CustomTabs(handle: Handle) {
  const owner = usePrimitive(handle, tabs, () => ({ defaultValue: "x" }))
  return () => (
    <HandleScope handle={owner}>
      <section data-testid="custom-tabs" mix={owner.part("root")}>
        <TabsList>
          <StarTab value="x">X</StarTab>
          <TabsTab value="y">Y</TabsTab>
        </TabsList>
        <output>{owner.state.value}</output>
        <TabsPanel value="x">X panel</TabsPanel>
        <TabsPanel value="y">Y panel</TabsPanel>
      </section>
    </HandleScope>
  )
}

function StarTab(handle: Handle<{ value: string; children?: RemixNode }>) {
  const tab = usePart(handle, tabs, "tab", "button")
  return () =>
    tab.render(
      { value: handle.props.value },
      { class: (state) => (state.selected ? "star on" : "star off"), children: handle.props.children },
    )
}

// Mounts and unmounts a component, whose instance must go with it.
function Mounting(handle: Handle) {
  let shown = true
  return () => (
    <section data-testid="mounting">
      <button
        data-testid="mount"
        mix={on("click", () => {
          shown = !shown
          handle.update()
        })}
      >
        {shown ? "Unmount" : "Mount"}
      </button>
      {shown && (
        <Collapsible defaultOpen>
          <CollapsibleTrigger>Mounted</CollapsibleTrigger>
          <CollapsiblePanel>Mounted panel</CollapsiblePanel>
        </Collapsible>
      )}
    </section>
  )
}

function App() {
  let saves = 0
  return () => (
    <main>
      <section data-testid="collapsible">
        <Collapsible onOpenChange={(open) => log(`collapsible:${open}`)}>
          <CollapsibleTrigger class="trigger">{(state) => (state.open ? "Close" : "Open")}</CollapsibleTrigger>
          <CollapsiblePanel class={(state) => (state.open ? "panel is-open" : "panel")}>Details</CollapsiblePanel>
        </Collapsible>
      </section>

      <section data-testid="tabs">
        <Tabs defaultValue="a">
          <TabsList>
            <TabsTab value="a">A</TabsTab>
            <TabsTab value="b">B</TabsTab>
            <TabsTab value="c">C</TabsTab>
          </TabsList>
          <TabsPanel value="a">Panel A</TabsPanel>
          <TabsPanel value="b">Panel B</TabsPanel>
          <TabsPanel value="c">Panel C</TabsPanel>
        </Tabs>
      </section>

      <ControlledTabs />

      <section data-testid="accordion">
        <Accordion defaultValue={["first"]}>
          <AccordionItem value="first">
            <AccordionHeader>
              <AccordionTrigger>First</AccordionTrigger>
            </AccordionHeader>
            <AccordionPanel>First panel</AccordionPanel>
          </AccordionItem>
          <AccordionItem value="second">
            <AccordionHeader>
              <AccordionTrigger>Second</AccordionTrigger>
            </AccordionHeader>
            <AccordionPanel>Second panel</AccordionPanel>
          </AccordionItem>
        </Accordion>
      </section>

      <section data-testid="button">
        <Button
          action={async () => {
            await new Promise((resolve) => setTimeout(resolve, 200))
            saves++
            log(`saved:${saves}`)
          }}
        >
          Save
        </Button>
      </section>

      <Disclosure />
      <CustomTabs />
      <Mounting />
    </main>
  )
}

const container = document.getElementById("app")!
const root = createRoot(container)
root.addEventListener("error", (event) => log(`root-error:${String((event as ErrorEvent).error ?? event)}`))
root.render(<App />)
root.flush()
container.setAttribute("data-ready", "")
