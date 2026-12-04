import { select } from "../../src/select.tsx"
import { describe, expect, spyOn, test } from "bun:test"
import { css, type RemixNode } from "remix/component"
import { renderToString } from "remix/component/server"
import { accordion } from "../../src/accordion.ts"
import { collapsible } from "../../src/collapsible.ts"
import { listbox } from "../../src/listbox.tsx"
import { dialog } from "../../src/dialog.ts"
import { changeEventType } from "../../src/primitive.tsx"
import { Tabs, TabsList, tabs } from "../../src/tabs.ts"
import { tabs as tabsPrimitive } from "@ui-sdk/core/tabs"

const html = (node: RemixNode) => renderToString(node)

const tag = (markup: string, slot: string, nth = 0) =>
  [...markup.matchAll(new RegExp(`<[a-z0-9]+ [^>]*data-slot="${slot}"[^>]*>`, "g"))][nth]?.[0] ?? ""

const attr = (opening: string, name: string) => opening.match(new RegExp(` ${name}="([^"]*)"`))?.[1]

/**
 * What a server render logged: Remix isolates a throwing mixin on the
 * server, logging its error and rendering the element without it.
 */
async function logged(node: RemixNode): Promise<string> {
  const spy = spyOn(console, "error").mockImplementation(() => {})
  try {
    await html(node)
    return spy.mock.calls.map((call) => String(call[0])).join("\n")
  } finally {
    spy.mockRestore()
  }
}

const has = (opening: string, name: string) => new RegExp(` ${name}(=|>| )`).test(opening)

describe("createMixins", () => {
  test("of<T>() only names a type: it's the same namespace", () => {
    expect(Object.is(select.of<"s" | "m">(), select)).toBe(true)
  })

  test("tabs: each element written by the app becomes its part, in server HTML", async () => {
    const markup = await html(
      <tabs.Context defaultValue="b">
        <section mix={tabs.root()}>
          <nav mix={tabs.list()} aria-label="Sections">
            <button mix={tabs.tab({ value: "a" })}>A</button>
            <button mix={tabs.tab({ value: "b" })}>B</button>
          </nav>
          <article mix={tabs.panel({ value: "a" })}>Panel A</article>
          <article mix={tabs.panel({ value: "b" })}>Panel B</article>
        </section>
      </tabs.Context>,
    )
    const root = tag(markup, "tabs")
    expect(root).toMatch(/^<section/)
    const list = tag(markup, "tabs-list")
    expect(list).toMatch(/^<nav/)
    expect(attr(list, "role")).toBe("tablist")
    expect(attr(list, "aria-label")).toBe("Sections")
    const [tabA, tabB] = [tag(markup, "tabs-tab", 0), tag(markup, "tabs-tab", 1)]
    expect(attr(tabA, "role")).toBe("tab")
    expect(attr(tabA, "aria-selected")).toBe("false")
    expect(attr(tabB, "aria-selected")).toBe("true")
    const [panelA, panelB] = [tag(markup, "tabs-panel", 0), tag(markup, "tabs-panel", 1)]
    expect(attr(panelB, "role")).toBe("tabpanel")
    expect(attr(panelB, "aria-labelledby")).toBe(attr(tabB, "id"))
    // The panel that isn't shown keeps its element, hidden.
    expect(has(panelA, "hidden")).toBe(true)
    expect(has(panelB, "hidden")).toBe(false)
    expect(markup).toContain("Panel A")
  })

  test("css() and the author's attributes join the part's", async () => {
    const markup = await html(
      <tabs.Context defaultValue="a">
        <div mix={tabs.list()}>
          <button id="first" class="tab" mix={[css({ padding: 4 }), tabs.tab({ value: "a" })]}>
            A
          </button>
        </div>
      </tabs.Context>,
    )
    const tab = tag(markup, "tabs-tab")
    expect(attr(tab, "id")).toBe("first")
    expect(attr(tab, "class")).toMatch(/\btab\b/)
    expect(attr(tab, "class")).toMatch(/rmx/)
    expect(attr(tab, "role")).toBe("tab")
  })

  test("accordion: a slot's Context gives the parts inside its props", async () => {
    const markup = await html(
      <accordion.Context defaultValue={["shipping"]}>
        <div mix={accordion.root()}>
          <accordion.ItemContext value="shipping">
            <div mix={accordion.item()}>
              <h3 mix={accordion.header()}>
                <button mix={accordion.trigger()}>Shipping</button>
              </h3>
              <div mix={accordion.panel()}>Carriers</div>
            </div>
          </accordion.ItemContext>
          <accordion.ItemContext value="billing">
            <div mix={accordion.item()}>
              <h3 mix={accordion.header()}>
                <button mix={accordion.trigger()}>Billing</button>
              </h3>
              <div mix={accordion.panel()}>Invoices</div>
            </div>
          </accordion.ItemContext>
        </div>
      </accordion.Context>,
    )
    const [open, closed] = [tag(markup, "accordion-trigger", 0), tag(markup, "accordion-trigger", 1)]
    expect(attr(open, "aria-expanded")).toBe("true")
    expect(attr(closed, "aria-expanded")).toBe("false")
    const [openPanel, closedPanel] = [tag(markup, "accordion-panel", 0), tag(markup, "accordion-panel", 1)]
    expect(attr(openPanel, "aria-labelledby")).toBe(attr(open, "id"))
    expect(attr(closedPanel, "aria-labelledby")).toBe(attr(closed, "id"))
    expect(attr(open, "id")).not.toBe(attr(closed, "id"))
  })

  test("a nested part's prop can be passed instead of a Context", async () => {
    const markup = await html(
      <accordion.Context defaultValue={["a"]}>
        <div mix={accordion.item({ value: "a" })}>
          <button mix={accordion.trigger({ value: "a" })}>A</button>
          <div mix={accordion.panel({ value: "a" })}>Panel</div>
        </div>
      </accordion.Context>,
    )
    expect(attr(tag(markup, "accordion-trigger"), "aria-expanded")).toBe("true")
  })

  test("a part needing a prop from around it says how to give it", async () => {
    expect(
      await logged(
        <listbox.Context>
          <div mix={listbox.root()}>
            <span mix={listbox.groupLabel()}>Fruit</span>
          </div>
        </listbox.Context>,
      ),
    ).toMatch(/listbox\.groupLabel\(\) needs its id: pass it, or put the element inside <listbox\.GroupContext>/)
  })

  test("a group's Context gives its label the group's id", async () => {
    const markup = await html(
      <listbox.Context>
        <div mix={listbox.root()} aria-label="Fruit">
          <listbox.GroupContext>
            <div mix={listbox.group()}>
              <span mix={listbox.groupLabel()}>Citrus</span>
              <div mix={listbox.item({ value: "lemon" })}>Lemon</div>
            </div>
          </listbox.GroupContext>
        </div>
      </listbox.Context>,
    )
    const group = tag(markup, "listbox-group")
    const label = tag(markup, "listbox-group-label")
    expect(attr(group, "role")).toBe("group")
    // The label's id comes from the group's, which the GroupContext made.
    expect(attr(label, "id")).toMatch(/-group-ui-sdk-/)
    expect(attr(tag(markup, "listbox-item"), "role")).toBe("option")
  })

  test("a part outside its Context says so", async () => {
    expect(await logged(<button mix={collapsible.trigger()}>Toggle</button>)).toMatch(
      /collapsible\.trigger\(\) must be used inside <collapsible\.Context>/,
    )
  })

  test("a closed dialog's content stays in the markup, hidden", async () => {
    const markup = await html(
      <dialog.Context>
        <button mix={dialog.trigger()}>Open</button>
        <div mix={dialog.content()}>
          <h2 mix={dialog.title()}>Title</h2>
        </div>
      </dialog.Context>,
    )
    const trigger = tag(markup, "dialog-trigger")
    expect(attr(trigger, "aria-haspopup")).toBe("dialog")
    const content = tag(markup, "dialog-content")
    expect(has(content, "hidden")).toBe(true)
  })

  test("mixins work inside a component root, sharing its instance", async () => {
    const markup = await html(
      <Tabs defaultValue="b">
        <TabsList>
          <button mix={tabs.tab({ value: "a" })}>A</button>
          <button mix={tabs.tab({ value: "b" })}>B</button>
        </TabsList>
      </Tabs>,
    )
    expect(attr(tag(markup, "tabs-tab", 1), "aria-selected")).toBe("true")
  })

  test("change events are named after the primitive and the callback", () => {
    expect(tabs.eventType("onValueChange")).toBe("ui-sdk:tabs-value-change")
    expect(changeEventType(tabsPrimitive, "onValueChange")).toBe("ui-sdk:tabs-value-change")
    expect(collapsible.eventType("onOpenChangeComplete")).toBe("ui-sdk:collapsible-open-change-complete")
  })
})

describe("components made from a namespace", () => {
  test("createParts takes the namespace, and a root without an element is its Context", async () => {
    const { createMixins, createParts, partInfo } = await import("../../src/primitive.tsx")
    expect(createMixins(tabsPrimitive)).toBe(tabs)
    const { Root, Tab } = createParts(tabs, { tab: "button" })
    expect(Root).toBe(tabs.Context)
    expect(partInfo(Tab)).toEqual({ primitive: tabsPrimitive, slot: "tab", tag: "button" })
    expect(partInfo(Tabs)).toEqual({ primitive: tabsPrimitive, slot: "root", tag: "div" })
  })

  test("a root with an element renders the Context around it, as the mixins would", async () => {
    const components = await renderToString(
      <Tabs defaultValue="a" id="t">
        <TabsList aria-label="L" />
      </Tabs>,
    )
    const mixins = await renderToString(
      <tabs.Context defaultValue="a">
        <div id="t" mix={tabs.root()}>
          <div mix={tabs.list()} aria-label="L" />
        </div>
      </tabs.Context>,
    )
    const slots = (html: string) => [...html.matchAll(/data-slot="([^"]+)"/g)].map((match) => match[1])
    expect(slots(components)).toEqual(slots(mixins))
    expect(components).toContain('id="t"')
  })
})

describe("the docs' mixin composition", () => {
  test("writes a component composition with the namespace's mixins and providers", async () => {
    const { apiReference, mixinComposition } = await import("../../preview/app/docs/api.ts")
    const api = (await apiReference("accordion"))!
    expect(api.namespaces.map((ns) => ns.name)).toEqual(["accordion"])
    expect(api.namespaces[0]!.providers).toEqual(["ItemContext"])
    const written = mixinComposition(
      `<Accordion>
  <AccordionItem value="a">
    <AccordionTrigger />
  </AccordionItem>
</Accordion>`,
      api.mixinParts,
    )
    expect(written).toBe(`<accordion.Context>
  <div mix={accordion.root()}>
    <accordion.ItemContext value="a">
      <div mix={accordion.item()}>
        <button mix={accordion.trigger()} />
      </div>
    </accordion.ItemContext>
  </div>
</accordion.Context>`)
    expect(mixinComposition("<Unknown />", api.mixinParts)).toBeUndefined()
  })
})

describe("identity and extensions", () => {
  test("a core extension's slots get mixins, which install it as they're used", async () => {
    const { menu } = await import("../../src/menu.tsx")
    expect(typeof menu.checkboxItem).toBe("function")
    expect(typeof menu.RadioGroupContext).toBe("function")
    const html = await renderToString(
      <menu.Context defaultOpen>
        <div mix={menu.content()}>
          <div mix={menu.checkboxItem({ value: "ruler", label: "Show ruler", defaultChecked: true })}>Show ruler</div>
        </div>
      </menu.Context>,
    )
    expect(html).toContain('data-slot="menu-checkbox-item"')
    expect(html).toContain('role="menuitemcheckbox"')
    expect(html).toContain('aria-checked="true"')
  })
})
