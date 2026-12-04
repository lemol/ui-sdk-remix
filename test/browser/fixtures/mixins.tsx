import { createDialogController } from "@ui-sdk/core/dialog"
import { css, on, type Handle } from "remix/component"
import { accordion } from "../../../src/accordion.ts"
import { collapsible } from "../../../src/collapsible.ts"
import { dialog } from "../../../src/dialog.ts"
import { Tabs, TabsList, TabsTab, tabs } from "../../../src/tabs.ts"
import { log, mount } from "./mount.tsx"

const tabStyle = css({ '&[aria-selected="true"]': { fontWeight: 700 } })

/** Tabs from mixins, listening for its change event on an ancestor. */
function MixinTabs() {
  return () => (
    <section
      mix={tabs.onValueChange((event) => {
        log(`tabs:${String(event.value)}:${event.reason}:${event.source}:${event.cause?.type}`)
      })}
    >
      <tabs.Context defaultValue="one">
        <div mix={tabs.root()} id="mixin-tabs">
          <div mix={tabs.list()} aria-label="Mixin tabs">
            <button mix={[tabStyle, tabs.tab({ value: "one" })]}>One</button>
            <button mix={[tabStyle, tabs.tab({ value: "two" })]}>Two</button>
            <button mix={[tabStyle, tabs.tab({ value: "three" })]}>Three</button>
          </div>
          <div mix={tabs.panel({ value: "one" })}>Panel one</div>
          <div mix={tabs.panel({ value: "two" })}>Panel two</div>
          <div mix={tabs.panel({ value: "three" })}>Panel three</div>
        </div>
      </tabs.Context>
    </section>
  )
}

/** A listener that cancels a change, the way `details.cancel()` would. */
function LockedTabs() {
  return () => (
    <tabs.Context defaultValue="free">
      <div
        mix={[
          tabs.root(),
          tabs.onValueChange((event) => {
            if (event.value === "locked") {
              log("locked:prevented")
              event.preventDefault()
            }
          }),
        ]}
      >
        <div mix={tabs.list()} aria-label="Locked tabs">
          <button mix={tabs.tab({ value: "free" })}>Free</button>
          <button mix={tabs.tab({ value: "locked" })}>Locked</button>
        </div>
        <div mix={tabs.panel({ value: "free" })}>Free panel</div>
        <div mix={tabs.panel({ value: "locked" })}>Locked panel</div>
      </div>
    </tabs.Context>
  )
}

/** Controlled from an event: the app keeps the value, as with a native input. */
function ControlledTabs(handle: Handle) {
  let value = "x"
  return () => (
    <tabs.Context value={value}>
      <div
        mix={[
          tabs.root(),
          tabs.onValueChange((event) => {
            value = event.value as string
            handle.update()
          }),
        ]}
      >
        <p data-testid="controlled-value">{value}</p>
        <div mix={tabs.list()} aria-label="Controlled tabs">
          <button mix={tabs.tab({ value: "x" })}>X</button>
          <button mix={tabs.tab({ value: "y" })}>Y</button>
        </div>
        <div mix={tabs.panel({ value: "x" })}>X panel</div>
        <div mix={tabs.panel({ value: "y" })}>Y panel</div>
      </div>
    </tabs.Context>
  )
}

/** A component reading the instance's state with `read(handle)`. */
function OpenLabel(handle: Handle) {
  return () => <span data-testid="open-label">{collapsible.read(handle).state.open ? "Showing" : "Hidden"}</span>
}

function MixinCollapsible() {
  return () => (
    <collapsible.Context>
      <div mix={collapsible.root()}>
        <button mix={collapsible.trigger()}>Details</button>
        <OpenLabel />
        <div mix={collapsible.panel()}>Collapsible body</div>
      </div>
    </collapsible.Context>
  )
}

function MixinAccordion() {
  return () => (
    <accordion.Context>
      <div mix={accordion.root()}>
        {["Shipping", "Billing"].map((label) => (
          <accordion.ItemContext key={label} value={label.toLowerCase()}>
            <div mix={accordion.item()}>
              <h3 mix={accordion.header()}>
                <button mix={accordion.trigger()}>{label}</button>
              </h3>
              <div mix={accordion.panel()}>{label} details</div>
            </div>
          </accordion.ItemContext>
        ))}
      </div>
    </accordion.Context>
  )
}

const dialogController = createDialogController()

/** A dialog's trigger outside its Context, connected by the controller. */
function MixinDialog() {
  return () => (
    <div>
      <button mix={dialog.trigger({ controller: dialogController })}>Detached dialog</button>
      <div mix={dialog.onOpenChange((event) => log(`dialog:${String(event.value)}:${event.reason}`))}>
        <dialog.Context controller={dialogController}>
          <button mix={dialog.trigger()}>Open dialog</button>
          <div mix={dialog.content()}>
            <h2 mix={dialog.title()}>Mixin dialog</h2>
            <button mix={dialog.close()}>Done</button>
          </div>
        </dialog.Context>
      </div>
    </div>
  )
}

/** A component root, with a mixin part inside it and a listener on it. */
function MixedTabs() {
  return () => (
    <Tabs defaultValue="c1" mix={tabs.onValueChange((event) => log(`mixed:${String(event.value)}`))}>
      <TabsList aria-label="Mixed tabs">
        <TabsTab value="c1">Component tab</TabsTab>
        <button mix={tabs.tab({ value: "c2" })}>Mixin tab</button>
      </TabsList>
    </Tabs>
  )
}

/** An author's handler that prevents the default skips the part's. */
function PreventedTab() {
  return () => (
    <tabs.Context defaultValue="p1">
      <div mix={tabs.list()} aria-label="Prevented tabs">
        <button mix={tabs.tab({ value: "p1" })}>P1</button>
        <button mix={[on("click", (event) => event.preventDefault()), tabs.tab({ value: "p2" })]}>P2</button>
      </div>
    </tabs.Context>
  )
}

mount(
  <main>
    <MixinTabs />
    <LockedTabs />
    <ControlledTabs />
    <MixinCollapsible />
    <MixinAccordion />
    <MixinDialog />
    <MixedTabs />
    <PreventedTab />
  </main>,
)
