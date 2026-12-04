# ui-sdk-remix

[UI SDK](https://ui-sdk.dev/docs) for **Remix 3**. It plays the same role for
Remix that `@ui-sdk/react` and `@ui-sdk/vue` play for their frameworks. The
behavior lives in `@ui-sdk/core`: state, keyboard, focus, ARIA, dismissal and
forms. This package only renders it, using Remix's component model:

- **setup runs once, render runs on every update.** A root makes its core
  instance in setup and reads it in render.
- **`handle.update()` decides when to render again.** A part renders again
  only when its presence, or state its render functions read, changes.
- **Every part is a mixin on an element you write**, the way Remix's own
  headless library, `@remix-run/ui`, does it. The mixin renders the part's
  attributes into server HTML, binds core's behavior once the element is
  inserted, and attaches core's handlers after yours.
- **Changes are DOM events.** They bubble from the part that made them, and
  `preventDefault()` cancels them.
- **Nothing browser-only runs on a server.** Subscriptions, binding and
  `keep()` start in queued tasks and `insert` events, which never run there.

```tsx
import { css } from "remix/component"
import { tabs } from "ui-sdk-remix/tabs"

const tabStyle = css({ '&[aria-selected="true"]': { fontWeight: 600 } })

function Settings() {
  return () => (
    <tabs.Context defaultValue="general">
      <section mix={[tabs.root(), tabs.onValueChange((event) => console.log(event.value, event.reason))]}>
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

Each entry also exports components made from the same namespace, the names
`@ui-sdk/react` uses, for when the default elements will do:
`<Tabs><TabsList><TabsTab value="general" /></TabsList></Tabs>`.

## Prior work

As of 2026-12-03 there is no published Remix adapter for UI SDK. Nothing
showed up in web searches, in the `vercel-labs/ui` issues and pull requests,
or in GitHub code search for anyone else building on `@ui-sdk/core/renderer`.
The upstream repository ships adapters for React, Vue, Svelte, Solid, Web
Components and Angular, and this package learns from them:

- `@ui-sdk/core/renderer` is the shared adapter contract: `attrs`,
  `partState`, `present`, `subscribe`, `handlers`, `ref`/`bind`, `takeOwnId`,
  `keep`/`unwatched`, and others. Upstream marks it undocumented and subject
  to change in any release, which is why `@ui-sdk/core` is pinned exactly.
- `createParts(primitive, tags)` and the schema rules (`id`, `key`,
  `from: "item"`, callbacks) follow `packages/react/src/use-primitive.tsx`
  and `packages/vue/src/create-parts.ts`.
- Instance lifecycle and option syncing follow the Vue adapter, whose
  setup-once model is closest to Remix's.
- The rendering contract in upstream's `contributing/architecture.md` sets
  the rules: author ids win, user handlers run first and can
  `preventDefault()` to skip the part's, and state is tracked only when read.

## Install

```sh
bun add ui-sdk-remix @ui-sdk/core@0.1.0-beta.23 remix
```

Set `"jsxImportSource": "remix/component"` in `tsconfig.json`. Exports point
at TypeScript source, so consume them through Bun or a bundler.

## Styling

Parts render without styles. Every part has a `data-slot` attribute, and
state adds attributes such as `data-open`, `data-pressed` or
`data-disabled`, so style them with your own CSS, as with `@ui-sdk/react`.

For a default look to start from, load `@ui-sdk/core/web.css` once. Our
parts write the same attributes as React's, so it styles them unchanged. It
sits in a `ui-sdk` cascade layer, so your own rules win. With Remix's asset
server, link it from your document:

```tsx
const theme = await assets.getHref(Bun.fileURLToPath(import.meta.resolve("@ui-sdk/core/web.css")))
// <link rel="stylesheet" href={theme} />
```

Its `--ui-*` custom properties (`--ui-radius`, `--ui-foreground`,
`--ui-font-size`…) set the theme; `--ui-radius` is `0`, which is why its
corners are square.

## The Remix way: mixins and DOM events

Every component entry exports a namespace per primitive, shaped as
`@remix-run/ui` shapes its own: `ui-sdk-remix/tabs` exports `tabs`,
`ui-sdk-remix/dialog` exports `dialog` and `alertDialog`. The example at the
top shows one. `docs/remix-way.md` has the design and its tradeoffs.

- **`ns.Context`** takes the primitive's options as props (`value`,
  `defaultValue`, `controller`, callbacks) and renders only its children.
- **`ns.<slot>(props)`**, in camel case (`tabs.tabIcon()`), makes the element
  that part: its attributes render on the server, its behavior binds in the
  browser, and its handlers run after the mixins before it in `mix`. A part
  that isn't present keeps its element, with `hidden`, as with UI SDK's web
  components.
- **`ns.<Slot>Context`**, like `accordion.ItemContext`, gives a slot's props
  to its own mixin and to the parts inside that read them, like an item's
  trigger and panel. Passing the prop to the mixin works too.
- **Changes are DOM events.** Each `onXChange`, `onXChangeComplete` and
  `onXCommit` callback also dispatches a bubbling `UiSdkChangeEvent` of type
  `ui-sdk:<name>-x-change` from the instance's first bound part, its root
  when it has one. It carries `value`, `reason`, `source`, `cause` and
  `details`. `preventDefault()` cancels the change when core lets it be
  canceled. `ns.onValueChange(handler)` is the typed `on()` mixin for it.
- **`ns.read(handle)`** gives the nearest instance's `state`,
  `present(slot)` and `slotState(slot)` in render, and renders that component
  again when they change. Prefer styling state from attributes like
  `data-state`, `aria-selected` and `data-checked`, which need no render.
- A part outside its Context connects through a controller:
  `dialog.trigger({ controller })`.

`switch` is a reserved word, so its namespace is `switchControl`. The
namespace covers one primitive. Wiring between primitives, like `Field`, a
toggle's group or toolbar, and form controls' hidden native inputs, is what
the components below add.

## Components

The components are made from the namespaces: `createParts(tabs, tags)`
gives each part its element, and its root is `tabs.Context` around the
root's element. They share one scope with the mixins, so the two mix: a
mixin part works inside `<Tabs>`, and `<Tabs mix={tabs.onValueChange(…)}>`
hears its changes. Some, like `Select`, `Slider` and the form controls, are
written by hand on the same engine, to add hidden inputs and `Field` wiring.

Every entry `@ui-sdk/react` and `@ui-sdk/vue` have exists here too, under
the same subpath and with the same export names, so their docs apply, and
`ui-sdk-remix` itself exports them all, like `@ui-sdk/vue`'s root (Vue's
`./nuxt` module has no Remix counterpart): `ui-sdk-remix/select` exports
`Select`, `SelectTrigger`, `SelectContent`, `SelectItem`… and
`createSelectController`, as `@ui-sdk/react/select` does.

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

Hooks become functions that take the component's `handle` in setup, the
Remix way: `useShortcut(handle, "Mod+K", run)`, `useAsyncOptions(handle, load)`,
`usePreference(handle, preference)`.

Every part takes:

- its element's props, plus `mix`. Your mixins run before the part's, so an
  `on("click", e => e.preventDefault())` skips the part's own click handling.
- `class`, `style` and `children` as values, or as functions of the part's state:
  `<CollapsibleTrigger>{(state) => (state.open ? "Hide" : "Show")}</CollapsibleTrigger>`.
- `render(props, state)` to render your own element. Spread `props` onto it;
  they carry the part's attributes and behavior in `mix`:
  `<TabsTab value="a" render={(props) => <a href="/a" {...props} />} />`.

Options are plain props: `value`/`defaultValue`, `open`/`defaultOpen`,
`checked`/`defaultChecked`, and `on<Key>Change` callbacks. A controlled value
follows the parent. Change it from the callback and call `handle.update()`:

```tsx
function Controlled(handle: Handle) {
  let value = "one"
  return () => (
    <Tabs value={value} onValueChange={(next) => { value = next; handle.update() }}>…</Tabs>
  )
}
```

`Button` takes `action(event, details)`, the core option, in place of
React's `onClick`. Return a Promise and the button stays pending
(`aria-busy`, `data-pending`) and ignores presses until it settles.

Controls inside a `Field` take its id, name, disabled state, label,
descriptions and errors, as in React. A root given a `controller` (from
`createXController()`) can be reached from parts rendered elsewhere: give
them the same `controller`, like `<PopoverTrigger controller={c}>` in a
header and `<Popover controller={c}>` further down. Until the root is in the
page such a part renders plainly. Lists change when given a new `items`
array, as with React.

## Your own components

`@ui-sdk/core`'s `definePrimitive` defines the behavior. Render it in one of
four ways:

```tsx
import { createMixins, createParts, usePart, usePrimitive, HandleScope } from "ui-sdk-remix/primitive"

// 0. The Remix way: a Context, a mixin per part, and its changes as events.
export const disclosure = createMixins(disclosurePrimitive)

// 1. Components made from it, each part with its element.
const { Root: Disclosure, Trigger, Panel } = createParts(disclosure, { root: "div", trigger: "button", panel: "div" })

// 2. A hand-written root. Each part is a mixin on any element.
function CopyButton(handle: Handle<{ text: string }>) {
  let copy = usePrimitive(handle, copyButton, () => ({ text: handle.props.text }))
  return () => <button mix={copy.part("root")}>{copy.state.copied ? "Copied" : "Copy"}</button>
}

// 3. A hand-written part of a library primitive, inside its root.
function StarTab(handle: Handle<{ value: string }>) {
  let tab = usePart(handle, tabs, "tab", "button")
  return () => tab.render({ value: handle.props.value }, { class: (s) => (s.selected ? "on" : "off") })
}
```

`usePrimitive` reads `options` again whenever the handle is used in a
render, so read `handle.props` inside it. Callbacks keep a stable identity
and always call your latest one. `state`, `present(slot)` and
`slotState(slot)` re-render the component when what they returned changes.
Wrap children in `<HandleScope handle={…}>` so that `createParts` and
`usePart` parts find a root you wrote by hand.

## Server rendering and hydration

Components render complete HTML on the server: ids, ARIA references,
`data-*` state attributes, and the visually hidden native inputs that let a
form submit before hydration. To make them interactive on a server-rendered
page, wrap your own island in `clientEntry` and start `run()` in the browser,
as usual in Remix. The library components aren't client entries themselves,
because their props include functions. `test/browser/island.tsx` is a working
example.

Remix gives a component a different `handle.id` on the server (`s…`) than on
the client (`c…`), so ids and the references to them are patched during
hydration.

## Overlays and portals

Popovers, menus, selects, dialogs, drawers, tooltips, hover cards and other
popups render their content where you write it, as `@ui-sdk/react` does by
default: core puts the content in the browser's top layer
(`popover="manual"`) as it opens, so no portal is needed.

Give a root or a content part a `container` to render the content
somewhere else, as in React: `<Popover container={el}>`, or
`<DialogContent container={el}>`, whose own `container` wins. Popups inside
it follow. Remix has no portal API, so `Portal` (from
`ui-sdk-remix/primitive`) renders its children into the container through a
root of their own, between two comment markers, and passes the context
around it through, so the parts inside still find their root. It's also how:

- an open `NavigationMenuContent` renders into the `NavigationMenuViewport`;
- a Combobox's or Autocomplete's input moves into the sheet's header in
  sheet presentation;
- `NumberInputScrubAreaCursor` renders on `document.body` while scrubbing;
- a browser without a top layer gets its popups on `document.body`.

## Differences from @ui-sdk/react

- Parts take `class`, not `className`, and `mix` instead of `ref` and `on*`
  handlers. Your mixins run before the part's.
- Core's `value` on a text control becomes Remix's `defaultValue`: core
  writes the live value itself, and Remix's `value` would control the field.
  Pass `value` yourself to control it.
- Server-rendered ids differ from client ids, as explained above, and a label
  rendered before a control with its own `id` points at it once the browser
  binds the control.

## Preview app

`preview/` is a documentation site for every component, like
[ui-sdk.dev's component pages](https://ui-sdk.dev/docs/react/components/):
a live demo and its code, installation, usage, examples, keyboard support,
and an API reference generated from `@ui-sdk/core`'s schemas and types. It
is itself a Remix 3 app: routes, controllers, server-rendered pages, and
demos hydrated as client entries, with the library served from `src/` by
Remix's asset server. Every demo is written the Remix way, with the mixin
namespaces on its own elements, so each one is an example of this
package's main interface. Like ui-sdk.dev, the demos have no styles of
their own beyond small `css()` mixins: `@ui-sdk/core/web.css` gives them
their look.

```sh
bun run preview   # http://localhost:44100/components
```

See `preview/README.md` for how it's built and how to add a page.

## Development

```sh
bun install
bunx playwright install chromium   # once, for the browser tests
bun run check                       # exports up to date, tsc, every test
bun run exports                     # writes package.json exports from src/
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
