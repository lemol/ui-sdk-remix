# ui-sdk-remix

Accessible, unstyled UI components for **Remix 3**.

[UI SDK](https://ui-sdk.dev/docs)'s `@ui-sdk/core` owns the behavior: state,
keyboard, focus, ARIA, dismissal and forms. This package renders that
behavior with Remix's component model:

- **Every part is a mixin on an element you write.** You keep the tag, the
  markup, the classes and the `css()`; the mixin adds ids, ARIA, `data-*`
  state, keyboard handling and focus.
- **Changes are DOM events.** They bubble from the part that made them, and
  `preventDefault()` cancels them.
- **Pages render complete HTML on the server**, form inputs included, and
  become interactive when Remix hydrates them.
- **Setup runs once, render runs on every update.** A part renders again
  only when state it reads changes, and nothing browser-only runs on a
  server.

```tsx
import { css, type Handle } from "remix/component"
import { tabs } from "ui-sdk-remix/tabs"

const tabStyle = css({ '&[aria-selected="true"]': { fontWeight: 600 } })

function Settings(handle: Handle) {
  return () => (
    <tabs.Context defaultValue="general">
      <section mix={tabs.root()}>
        <nav mix={tabs.list()} aria-label="Settings">
          <button mix={[tabStyle, tabs.tab({ value: "general" })]}>General</button>
          <button mix={[tabStyle, tabs.tab({ value: "advanced" })]}>Advanced</button>
        </nav>
        <article mix={tabs.panel({ value: "general" })}>…</article>
        <article mix={tabs.panel({ value: "advanced" })}>…</article>
      </section>
    </tabs.Context>
  )
}
```

The arrow keys move between tabs, the selected tab gets
`aria-selected="true"`, each panel is labelled by its tab, and the server
HTML already has all of it.

## Install

It isn't on npm yet, so install it from GitHub, at the latest commit on
`main`:

```sh
bun add github:lemol/ui-sdk-remix @ui-sdk/core@0.1.0-beta.23 remix
# or
npm install --allow-git=root github:lemol/ui-sdk-remix @ui-sdk/core@0.1.0-beta.23 remix
# or
pnpm add github:lemol/ui-sdk-remix @ui-sdk/core@0.1.0-beta.23 remix
```

npm 12 installs from Git only with `--allow-git`.

Set `"jsxImportSource": "remix/component"` in `tsconfig.json`. Exports point
at TypeScript source, so consume them through Bun or a bundler.

`@ui-sdk/core` is pinned to an exact version: this package builds on its
renderer contract, which may change in any release.

Import each component from its own entry, like `ui-sdk-remix/tabs` or
`ui-sdk-remix/select`. The package root exports everything at once, but the
entries load less.

## Agents

The docs for the installed version ship in the package as Markdown, and
`docs/llms.txt` is their index. Add a note like this to your app's
`AGENTS.md`:

```md
Before using ui-sdk-remix, read node_modules/ui-sdk-remix/docs/llms.txt,
then the page in its docs/components/ for each component you use. Read
node_modules/remix/INDEX.md for Remix itself.
```

If your agent supports skills, add
`node_modules/ui-sdk-remix/skills/ui-sdk-remix/` to its skills: it says
when to read those docs, and the rules for building with the package.

## How it works

Every entry exports a namespace per primitive: `ui-sdk-remix/tabs` exports
`tabs`, `ui-sdk-remix/dialog` exports `dialog` and `alertDialog`. A
namespace has:

| Member | What it does |
| --- | --- |
| `ns.Context` | Owns the instance. Takes the primitive's options as props (`value`, `defaultValue`, `open`, `controller`, callbacks…) and renders only its children. |
| `ns.<part>(props)` | The mixin that makes an element that part, in camel case: `tabs.tab()`, `tabs.tabIcon()`. Its attributes render on the server, its behavior binds in the browser. A part that isn't present keeps its element, with `hidden`. |
| `ns.<Part>Context` | Shares a part's props with the parts inside it, like an accordion item's `value` with its trigger and panel: `accordion.ItemContext`. |
| `ns.on<X>Change(handler)` | Listens for the change event, typed with the primitive's value and reasons: `tabs.onValueChange()`, `dialog.onOpenChange()`. |
| `ns.read(handle)` | In render, the nearest instance's `state`, `present(part)` and `slotState(part)`. The component renders again when what it read changes. |
| `ns.of<T>()` | The same namespace, typed with `T`: `select.of<Size>()`. |

Each `onXChange`, `onXChangeComplete` and `onXCommit` callback also
dispatches a bubbling `UiSdkChangeEvent` of type `ui-sdk:<name>-x-change`,
from the instance's root when it has one. It carries `value`, `reason`,
`source`, `cause` (the DOM event behind it) and `details`, and
`preventDefault()` cancels the change when core lets it be canceled.

Style state from attributes, such as `data-state`, `aria-selected`,
`aria-expanded` or `data-checked`: that needs no render and works before
hydration. Reach for `ns.read(handle)` when the markup itself depends on
state.

`switch` is a reserved word, so its namespace is `switchControl`.

## Examples

Every component has a page in `docs/components/`, with its demos as code
you can copy.

### An accordion

An item's Context shares its `value` with the header, trigger and panel
inside it.

```tsx
import { accordion } from "ui-sdk-remix/accordion"

const questions = [
  { value: "shipping", question: "How long does shipping take?", answer: "Two business days." },
  { value: "returns", question: "Can I return an order?", answer: "Within 30 days, unused." },
]

function Faq() {
  return () => (
    <accordion.Context defaultValue={["shipping"]}>
      <div mix={accordion.root()}>
        {questions.map((item) => (
          <accordion.ItemContext key={item.value} value={item.value}>
            <div mix={accordion.item()}>
              <h3 mix={accordion.header()}>
                <button mix={accordion.trigger()}>{item.question}</button>
              </h3>
              <div mix={accordion.panel()}>
                <p>{item.answer}</p>
              </div>
            </div>
          </accordion.ItemContext>
        ))}
      </div>
    </accordion.Context>
  )
}
```

### A dialog that keeps unsaved edits

The open change is an event, so a listener can cancel it. Here Escape and
outside presses don't close the dialog while it has text; its own buttons
still do.

```tsx
import { css, on, type Handle } from "remix/component"
import { dialog } from "ui-sdk-remix/dialog"

const actions = css({ display: "flex", justifyContent: "flex-end", gap: "0.5rem" })

function NewNote(handle: Handle) {
  let dirty = false

  return () => (
    <dialog.Context>
      <div
        mix={dialog.onOpenChange((event) => {
          if (!event.value && dirty && event.reason !== "close-press") event.preventDefault()
        })}
      >
        <button mix={dialog.trigger()}>Write a note</button>
        <div mix={dialog.backdrop()} />
        <div mix={dialog.content()}>
          <h2 mix={dialog.title()}>New note</h2>
          <p mix={dialog.description()}>While it has text, only Discard or Save close it.</p>
          <textarea
            aria-label="Note"
            mix={on("input", (event) => {
              dirty = event.currentTarget.value !== ""
            })}
          />
          <div mix={actions}>
            <button mix={dialog.close()}>Discard</button>
            <button mix={dialog.close({ value: "save" })}>Save</button>
          </div>
        </div>
      </div>
    </dialog.Context>
  )
}
```

### A controlled select in a form

A controlled value follows the Context's props: change it from the callback
and call `handle.update()`. `select.formInput()` is the hidden native input
the form submits, already in the server HTML. A small reader component
shows the chosen label with `select.read(handle)`.

```tsx
import type { Handle } from "remix/component"
import { select } from "ui-sdk-remix/select"

const roles = [
  { value: "viewer", label: "Viewer" },
  { value: "editor", label: "Editor" },
  { value: "admin", label: "Admin" },
]

function ValueText(handle: Handle) {
  return () => {
    const value = select.read(handle).slotState("value", { placeholder: "Choose a role" })
    return value.placeholder ? "Choose a role" : value.label
  }
}

function RolePicker(handle: Handle) {
  let role: string | null = "viewer"

  return () => (
    <select.Context
      name="role"
      items={roles}
      value={role}
      onValueChange={(next) => {
        role = next
        handle.update()
      }}
    >
      <div mix={select.root()}>
        <label mix={select.label()}>Role</label>
        <button mix={select.trigger()}>
          <span mix={select.value({ placeholder: "Choose a role" })}>
            <ValueText />
          </span>
        </button>
        <div mix={select.content({ sideOffset: 6 })}>
          <div mix={select.list()}>
            {roles.map((item) => (
              <select.ItemContext key={item.value} value={item.value} label={item.label}>
                <div mix={select.item()}>
                  <span mix={select.itemText()}>{item.label}</span>
                  <span mix={select.itemIndicator()} />
                </div>
              </select.ItemContext>
            ))}
          </div>
        </div>
        <input mix={select.formInput()} />
      </div>
    </select.Context>
  )
}
```

Giving the Context the same data as `items` lets the server HTML show the
chosen label before the items bind.

### A validated field

A control joins a field by mixing both parts on one element, the field's
first. The field labels it, describes it, and shows the error that matches
the browser's validity.

```tsx
import { field } from "ui-sdk-remix/field"
import { input } from "ui-sdk-remix/input"

function HandleField() {
  return () => (
    <field.Context name="handle">
      <div mix={field.root()}>
        <label mix={field.label()}>Handle</label>
        <input.Context>
          <input name="handle" required pattern="[a-z0-9-]+" mix={[field.control(), input.root()]} />
        </input.Context>
        <p mix={field.description({ value: "hint" })}>Lowercase letters, digits and dashes.</p>
        <div mix={field.error({ value: "pattern", match: "patternMismatch" })}>
          Only lowercase letters, digits and dashes.
        </div>
      </div>
    </field.Context>
  )
}
```

### Components, when the default elements will do

Each entry also exports components made from its namespace. Each part comes
with an element of its own, and the root is the namespace's `Context`
around the root's element:

```tsx
import { Tabs, TabsList, TabsPanel, TabsTab } from "ui-sdk-remix/tabs"

function Settings(handle: Handle) {
  let tab: string | null = "general"
  return () => (
    <Tabs value={tab} onValueChange={(next) => { tab = next; handle.update() }}>
      <TabsList aria-label="Settings">
        <TabsTab value="general">General</TabsTab>
        <TabsTab value="advanced">Advanced</TabsTab>
      </TabsList>
      <TabsPanel value="general">…</TabsPanel>
      <TabsPanel value="advanced">…</TabsPanel>
    </Tabs>
  )
}
```

The two mix: a mixin part works inside `<Tabs>`, and
`<Tabs mix={tabs.onValueChange(…)}>` hears its changes. Every part
component takes:

- its element's props, plus `mix`. Your mixins run before the part's, so
  `on("click", (event) => event.preventDefault())` skips the part's own
  click handling.
- `class`, `style` and `children` as values, or as functions of the part's
  state:
  `<CollapsibleTrigger>{(state) => (state.open ? "Hide" : "Show")}</CollapsibleTrigger>`.
- `render(props, state)` to render your own element. Spread `props` onto it:
  `<TabsTab value="a" render={(props) => <a href="/a" {...props} />} />`.

Some components, like `Select`, `Slider` and the form controls, add what
only a component can: hidden native inputs, `Field` wiring and portal
fallbacks.

## Styling

Parts render without styles. Every part has a `data-slot` attribute, and
state adds attributes such as `data-open`, `data-pressed` or
`data-disabled`, so style them with your own CSS or `css()` mixins.

For a default look to start from, load `@ui-sdk/core/web.css` once. It sits
in a `ui-sdk` cascade layer, so your own rules win. With Remix's asset
server, link it from your document:

```tsx
const theme = await assets.getHref(Bun.fileURLToPath(import.meta.resolve("@ui-sdk/core/web.css")))
// <link rel="stylesheet" href={theme} />
```

Its `--ui-*` custom properties (`--ui-radius`, `--ui-foreground`,
`--ui-font-size`…) set the theme.

## Server rendering and hydration

Components render complete HTML on the server: ids, ARIA references,
`data-*` state attributes, and the visually hidden native inputs that let a
form submit before hydration. To make them interactive, wrap your own
island in `clientEntry` and start `run()` in the browser, as usual in Remix:

```tsx
// app/settings.tsx
import { clientEntry, type Handle } from "remix/component"
import { tabs } from "ui-sdk-remix/tabs"

export const Settings = clientEntry(import.meta.url, function Settings(handle: Handle) {
  return () => <tabs.Context defaultValue="general">…</tabs.Context>
})
```

```ts
// app/entry.ts, loaded by the page
import { run } from "remix/component"

const app = run({
  async loadModule(moduleUrl, exportName) {
    return (await import(moduleUrl))[exportName]
  },
})
await app.ready()
```

The library's own components aren't client entries, because their props
include functions. Remix gives a component a different `handle.id` on the
server (`s…`) than on the client (`c…`), so ids and the references to them
are patched during hydration. `test/browser/island.tsx` is a working
example.

## Wiring and controllers

A namespace covers one primitive. Wire primitives together with the options
core gives for it:

- a control joins a field by mixing both parts on one element:
  `<input mix={[field.control(), input.root()]} />`;
- a toggle, a checkbox or a menu joins its group, bar or parent menu through
  an option read from the other's namespace:
  `<toggle.Context group={() => toggleGroup.read(handle).api}>`;
- a form control's hidden native input is an element you write:
  `<input mix={checkbox.input()} />`.

A part outside its Context reaches its instance through a controller, made
by the entry's `createXController()`: give the root and the part the same
one, like `<popover.Context controller={c}>` and
`<button mix={popover.trigger({ controller: c })}>` in a header. Until the
root is in the page, such a part renders plainly.

## Overlays and portals

Popovers, menus, selects, dialogs, drawers, tooltips and hover cards render
their content where you write it: core moves it into the browser's top
layer (`popover="manual"`) as it opens, so no portal is needed.

Give a root or a content part a `container` to render the content
somewhere else: `<Popover container={el}>`, or `<DialogContent
container={el}>`, whose own `container` wins. Popups inside it follow.
The content goes there through Remix's `Portal`, from `remix/component`,
so it stays in its component tree: the parts inside still find their root
and read the context around it. It's also how:

- an open `NavigationMenuContent` renders into the `NavigationMenuViewport`;
- a Combobox's or Autocomplete's input moves into the sheet's header in
  sheet presentation;
- a TokenInput's `renderToken` renders into the element the editor keeps
  for each token;
- `NumberInputScrubAreaCursor` renders on `document.body` while scrubbing;
- a browser without a top layer gets its popups on `document.body`.

`Portal` from `ui-sdk-remix/primitive` is Remix's with a popup's rules: it
renders in place while it has no container, and on a server, and tells the
popups inside which container to follow. Remix's takes an HTML element of
its own document, so a shadow root, or an element of another document like
an iframe's, gets the content in a root of its own, with the same context.
For anything else, use Remix's.

## Components

| Kind | Entries |
| --- | --- |
| Disclosure | `accordion`, `collapsible`, `tabs` |
| Overlays | `alert-dialog`, `dialog`, `drawer`, `hover-card`, `overlays`, `popover`, `toast`, `tooltip` |
| Menus and navigation | `command`, `menu`, `menubar`, `navigation-menu`, `pagination`, `toolbar`, `trigger-menu`, `tree` |
| Lists | `autocomplete`, `combobox`, `listbox`, `select` |
| Forms | `checkbox`, `color-picker`, `field`, `file-input`, `input`, `number-input`, `otp-input`, `password-input`, `radio`, `rating`, `segmented-control`, `slider`, `switch`, `textarea`, `toggle`, `token-input` |
| Dates and times | `calendar`, `date-input`, `date-picker`, `time-input` |
| Display | `avatar`, `button`, `carousel`, `image-cropper`, `label`, `meter`, `progress`, `resizable`, `scroll-area`, `separator`, `timeline`, `waterfall` |
| Page | `preferences`, `shortcuts` (`useShortcut`, `useShortcutHint`), `async-options` (`useAsyncOptions`) |
| Helpers from core | `agent`, `color`, `date`, `gesture`, `history`, `image`, `number`, `observe`, `text-match` |
| Building blocks | `primitive`: `createMixins`, `createParts`, `usePrimitive`, `usePart`, `PartView`, `HandleScope`, `nearest`, `around`, `createContext`, `renderElement`, `mergeProps`, `partMixin`, `createPartMixin`, `watchInstance`, `Portal`, `withContainer` |

Page-level helpers take the component's `handle` and are called in setup:
`useShortcut(handle, "Mod+K", run)`, `useAsyncOptions(handle, load)`,
`usePreference(handle, preference)`.

`button.Context` takes `action(event, details)`. Return a Promise and the
button stays pending (`aria-busy`, `data-pending`) and ignores presses until
it settles.

## Native parts

Some components have a second entry, `ui-sdk-remix/<component>/native`, with
the same names, where the browser's own element does the work: `<dialog>`,
`popover`, `<details>`, `<input>`, with invoker commands and CSS anchor
positioning. The part reports and controls it.

```tsx
import { dialog } from "ui-sdk-remix/dialog/native"

<dialog.Context>
  <button mix={dialog.trigger()}>Settings</button>
  <dialog mix={dialog.content()}>
    <h2 mix={dialog.title()}>Settings</h2>
    <button mix={dialog.close()}>Done</button>
  </dialog>
</dialog.Context>
```

The server's HTML already works: it opens, traps focus and closes before
hydration, and on a page with no script. Hydrated, it has `open`, change
events with a reason that can be refused, and controllers, like every other
entry.

Native entries: `dialog`, `alert-dialog`, `drawer`, `popover`, `menu`,
`tooltip`, `hover-card`, `collapsible`, `accordion`, `button`, `field`,
`input`, `textarea`, `number-input`, `date-input`, `time-input`,
`color-picker`, `otp-input`, `file-input`, `checkbox`, `switch`, `radio`,
`segmented-control`, `rating`, `select`, `slider`, `progress`, `meter`. They
offer what the element can do:
`docs/native.md` lists what each adds, what only the entry without `/native`
has, and what happens in a browser that lacks a feature.

`@ui-sdk/core/web.css` styles a native part by the same `data-slot`. What the
browser draws itself, like a checkbox's mark or a slider's track, takes a
few more rules: each component's page in `docs/components/` has them, under
"Native entry", for the same look as the entry without `/native`.

## Your own primitives

`@ui-sdk/core`'s `definePrimitive` defines behavior. Render it with the
same tools the library uses:

```tsx
import { createMixins, createParts, usePart, usePrimitive } from "ui-sdk-remix/primitive"

// A namespace: a Context, a mixin per part, and its changes as events.
export const disclosure = createMixins(disclosurePrimitive)

// Components made from it, each part with its element.
const { Root: Disclosure, Trigger, Panel } = createParts(disclosure, { root: "div", trigger: "button", panel: "div" })

// A component written by hand. Each part is a mixin on any element.
function CopyButton(handle: Handle<{ text: string }>) {
  let copy = usePrimitive(handle, copyButton, () => ({ text: handle.props.text }))
  return () => <button mix={copy.part("root")}>{copy.state.copied ? "Copied" : "Copy"}</button>
}

// A part of a library primitive, written by hand inside its root.
function StarTab(handle: Handle<{ value: string }>) {
  let tab = usePart(handle, tabs, "tab", "button")
  return () => tab.render({ value: handle.props.value }, { class: (s) => (s.selected ? "on" : "off") })
}
```

`usePrimitive` reads `options` again whenever the handle is used in a
render, so read `handle.props` inside it. Callbacks keep a stable identity
and always call your latest one. `state`, `present(part)` and
`slotState(part)` re-render the component when what they returned changes.
Wrap children in `<HandleScope handle={…}>` so that `createParts` and
`usePart` parts find a root you wrote by hand.

`docs/mixins.md` records the design of namespaces, events and types, and
their limits.

## Good to know

- Parts take `class`, not `className`, and `mix` for handlers and
  behavior. Your mixins run before the part's.
- An attribute you write on the element wins over the part's: an `id`, or
  `type="submit"` on a button part.
- A text control's first value belongs on the element:
  `<input mix={input.root()} defaultValue="Lisbon" />`. Core reads it when
  it binds. A controlled `value` goes on both the Context and the element.
- A mixin can't remove its element, so an absent part keeps it with
  `hidden`. A class that sets `display` would show it: scope such styles
  with `:not([hidden])`, or render the element conditionally with
  `ns.read(handle).present(part)`.
- Change events bubble, so an outer listener hears an inner instance of the
  same primitive. Check `event.target` when that matters.
- Lists change when given a new `items` array.

## Preview app

`preview/` is a documentation site for every component, live at
https://ui-sdk-remix.vercel.app: a live demo and its code, installation,
usage, examples, keyboard support, and an API reference generated from
`@ui-sdk/core`'s schemas and types. It is itself a Remix 3
app, with routes, controllers, server-rendered pages, and demos hydrated as
client entries, and it serves the library from `src/` through Remix's
asset server. Every demo puts the namespaces' mixins on its own elements,
and `@ui-sdk/core/web.css` gives them their look.

The Native switch in its header shows each component's
[native entry](#native-parts) in its place, at `/native/<component>`, with
the stylesheet that makes the browser's element look the same.

```sh
bun run preview   # http://localhost:44100/components
```

See `preview/README.md` for how it's built and how to add a page.

## Development

```sh
bun install
bunx playwright install chromium   # once, for the browser tests
bun run check                       # exports and docs up to date, tsc, every test
bun run exports                     # writes package.json exports from src/
bun run docs                        # writes docs/llms.txt and docs/components/
bun test test/preview               # the preview app's pages and demos
```

- `test/server.test.tsx` and `test/server/` render each component with
  `renderToString`.
- `test/browser/` drives Chromium through Playwright, used as a library, so
  `bun test` stays the only runner. It covers a client-rendered app
  (`fixture.tsx`) and a page rendered by `renderToStream` and hydrated by
  `run()` (`island.tsx`, `client.ts`). Both are bundled with UI SDK's
  development build and `__UI_SDK_STRICT__`, so any warning UI SDK raises
  about how a part is rendered fails the test.
