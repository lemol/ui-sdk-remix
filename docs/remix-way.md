# The Remix way: mixins, context and DOM events

This note analyses how to express UI SDK's headless behaviors the way Remix 3
expresses its own (`@remix-run/ui`), what that costs, and what was chosen.
It's the design record for `createMixins` in `src/primitive.tsx`, and for
building `createParts` on it.

## Where we started

The first port learned from `@ui-sdk/react`. Its main interface was a set of
components per primitive, made by `createParts(primitive, tags)`:

```tsx
<Tabs defaultValue="a" onValueChange={(value) => …}>
  <TabsList>
    <TabsTab value="a">A</TabsTab>
  </TabsList>
  <TabsPanel value="a">…</TabsPanel>
</Tabs>
```

Every part is a component that picks its tag, takes a `render` prop to swap
the element, and takes `class`, `style` and `children` as functions of state.
Changes come back through `onXChange` callback props. Underneath, each part
already attached its behavior through a mixin, the `part()` mixin. But that
mixin was an implementation detail, reachable only by writing an instance by
hand with `usePrimitive`.

## How Remix does headless UI

`@remix-run/ui` (`packages/ui` in the Remix repository) is Remix's own
headless library. Every primitive follows one shape:

```tsx
import * as accordion from "@remix-run/ui/accordion"

<accordion.Context defaultValue="shipping">
  <div mix={[rootStyle, accordion.root()]}>
    <accordion.ItemContext value="shipping">
      <div mix={accordion.item()}>
        <h3><button mix={accordion.trigger()}>Shipping</button></h3>
        <div mix={accordion.content()}>…</div>
      </div>
    </accordion.ItemContext>
  </div>
</accordion.Context>
```

- **One provider component owns state.** `Context` takes the controlled and
  uncontrolled props (`value`, `defaultValue`, `onValueChange`) and renders
  only its children. Nested scopes get their own small providers, like
  `ItemContext`.
- **Every part is a mixin on an element the app writes.** The app owns the
  tag, the markup, the classes and `css()`. The mixin adds ARIA, ids,
  `data-state`, keyboard handling and focus. Tabs' `tab({ name })` takes the
  part's own props as arguments.
- **Changes are DOM events.** Each primitive defines an `Event` subclass with
  a namespaced type (`rmx:tabs-change`), declares it on
  `HTMLElementEventMap`, dispatches it from the root element and lets it
  bubble. An `onTabsChange(handler)` helper is just `on(type, handler)`.
  The callback prop stays for controlled state.
- **State is styled with attributes, not JavaScript.** `data-state`,
  `aria-expanded` and `hidden` drive `css()` selectors, which work before
  hydration and need no render.
- **Content stays in the markup.** A closed accordion panel keeps its element
  with `inert` and `aria-hidden`. Only popups that must leave their place use
  a `Portal` component.

`@ui-sdk/web`, core's own web components adapter, lands in the same place
from the platform side: absent parts stay in the markup with `hidden`, and
`onXChange` callbacks become cancelable `xchange` events carrying
`{ value, reason, event, source }`. `preventDefault()` cancels the change.

## What we can map, part by part

| UI SDK core                         | Remix idiom                                           | Fit                                  |
| ----------------------------------- | ----------------------------------------------------- | ------------------------------------ |
| A primitive's options               | `ns.Context` props                                    | Direct                               |
| `instance.part(slot, props)`        | `ns.slot(props)` mixin                                | Direct: the `part()` mixin already exists |
| Slot props read `from` another slot | `ns.ItemContext`-style providers, or explicit args    | Needs a provider: see limitations    |
| `id` and `key` slot props           | Generated from the mixin's `handle.id`, or `keyOf`    | Direct                               |
| A slot repeated by position         | Its `index` is its id, as the components pass it      | Direct: `slider.thumb({ index })`    |
| A slot repeated inside another      | The enclosing part's key, from its Context            | Direct: a command item's shortcut    |
| Any other repeated slot             | An `id` argument: `scrollbar({ orientation, id })`    | The app names it, as components do   |
| Core extensions (menu's checkboxes) | `createMixins(primitive, extensions)`: their slots get mixins that install them | Direct, props untyped |
| `attrs()`, server-safe              | The mixin's render, which also runs on the server     | Direct                               |
| `bind`, `connect`, focus            | The mixin's `insert` and `remove` lifecycle           | Direct                               |
| `handlers()`                        | Nested `on()` mixins, after the author's              | Direct                               |
| `onXChange(value, details)`         | A bubbling, cancelable `ui-sdk:<name>-x-change` event | Direct, plus the callback prop       |
| `details.cancel()`                  | `event.preventDefault()`                              | Direct                               |
| `present(part)`                     | `hidden` on the element                               | Different from React: see below      |
| Slot state for render functions     | `data-*` attributes, or `ns.read(handle)` in render   | Prefer attributes                    |
| `controller` option                 | `ns.Context controller={…}` and `ns.slot({ controller })` | Direct                           |
| `container`, portals                | Render in place. The top layer handles popups         | Partial: see limitations             |

## Limitations and tradeoffs

**A mixin can't remove its element.** A component part returns `null` while
its part isn't present. A mixin can only change its host's props, so an
absent part keeps its element with `hidden` and is unbound, as in
`@ui-sdk/web`. That's the platform behavior Remix prefers: the content is in
the server HTML, `hidden="until-found"` keeps working, and nothing mounts
again when the part comes back. The cost is that an author who wants an
element gone must render it conditionally, reading presence through
`ns.read(handle).present(slot)`. A class that sets `display` would also show a
hidden part. Authors scope such styles with `:not([hidden])`, as
`@ui-sdk/web`'s default stylesheet does.

**Context flows through components, not elements.** A mixin reads context
from the components above its host, never from a parent element's mixin. So
a slot whose props come `from` an enclosing slot, like an accordion trigger's
`value` from its item, needs a provider component, exactly as Remix's
`accordion.ItemContext` does. Every slot gets one, named after it
(`accordion.ItemContext`), and it shares its props with the parts inside.
That includes slots named `root`: a radio group's radios are its `root`
slot, and each radio's indicator reads its value, through
`radioGroup.RootContext`.
Passing the prop to the mixin (`accordion.trigger({ value: "a" })`) always
works too, and wins.

**State in markup needs a reader.** With components, `children` can be a
function of the part's state. With mixins, the markup belongs to the app's
own component, which doesn't render again when the instance changes. Two
answers, in order of preference:

1. Style from attributes: `[data-state="open"]`, `[aria-selected="true"]`,
   `[data-checked]`. No render, and it works before hydration.
2. Read it: `let tabs = ns.read(handle)` in render gives `state`,
   `present(slot)` and `slotState(slot)`. The reading component renders
   again when what it read changes, the same tracking a part uses.

**Events bubble, so nested instances are heard by outer listeners.** That's
Remix's choice for `rmx:navigation` and its UI events. Every event type
carries the primitive's name, so a select inside a dialog never reaches the
dialog's `openChange` listener. But an accordion inside an accordion's panel
does reach the outer one, and a listener that cares can check
`event.target`.

**Which element dispatches.** Events need an element. The rule: the element
of the first slot, in the primitive's schema order, that is bound and still
in the document. That's the root when there's one, like Tabs' root. For a
dialog or popover, which have no root, it's the trigger, so a listener on an
ancestor of the trigger hears every change. Changes before any part is bound,
like a controller's call during setup, dispatch nothing. The callback prop
still runs.

**A form control's first value is the element's own.** A component writes
`defaultValue` onto the element it renders. A mixin doesn't own the element,
so `input.Context defaultValue="…"` only reaches core, and the server HTML
has an empty input until hydration. Write it on the element instead, as the
platform does: `<input mix={input.root()} defaultValue="Lisbon" />`. Core
reads it when it binds. A controlled `value` goes on both: the Context, so
core follows it, and the element, so the page shows it.

**The app's attributes win where it wrote them.** An `id` the app writes
replaces the part's, and so does a `type`: `<button type="submit"
mix={button.root()}>` submits its form, though the part's default is
`type="button"`.

**Parts that only a component told apart.** Core identifies a slot's parts
by their `id`, or else their `value`. The components pass an `id` where a
slot names neither: a segment's key, a scrollbar's orientation, a thumb's
index. A mixin does the same from its `index`, or from the key of the part
around it given by its Context, and otherwise takes an `id` argument. Two
date segments or two scrollbars without one would share one part, and the
last bound would win.

**Data-driven content is the app's to write.** A component like
`ToastRegion` or `TriggerMenu` renders its items from state or data. With
mixins, a small reader component maps `ns.read(handle).slotState(…)` to the
app's own markup. The same goes for a part's default text, like a select's
value or an empty list's message, which a reader writes as children. A list
whose items are mixins teaches core their labels only once they bind, so
for the server HTML to show the chosen label, give the Context the same data
as `items`, as a component reading its children would.

**What still needs a component.** Token input's `renderToken`, custom
content inside a token, is a render prop of the `TokenInput` root, and has
no mixin form. `Preferences` isn't a primitive.

**Only change-shaped callbacks become events.** `onXChange`,
`onXChangeComplete` and `onXCommit` become events. Callbacks whose presence
changes behavior, like a combobox's `onCreate` that shows a create item, or
ones that return a value, like `onLoadMore`, stay callback props only.
Supplying them on every instance would change what the primitive does.

**Portals.** Without a portal component, popups render where they're written.
Core moves them into the browser's top layer as they open, which needs no
portal in a current browser. `Portal` stays exported for content that must
render into another container.

**Wiring between primitives is written, not automatic.** A component links
primitives by itself: a `Toggle` inside a `ToggleGroup`, a control inside a
`Field`, a menu inside a `Menubar`. A mixin namespace exposes one primitive,
so the app writes the link, with the options core gives for it:

- a control joins a field by mixing both parts on one element:
  `<input mix={[field.control(), input.root()]} />`;
- a toggle, a checkbox or a menu joins its group, bar or parent menu through
  an option read from the other's namespace in a small reader:
  `<toggle.Context group={() => toggleGroup.read(handle).api}>`, and the same
  with `checkboxGroup`, `menubar`, or a submenu's `parent`;
- a form control's hidden native input is an element the app writes:
  `<input mix={checkbox.input()} />`.

**The namespace is the declaration, and components are made from it.** Each
entry declares its namespace first, `export const tabs = createMixins(...)`,
and `createParts(tabs, tags)` makes the components from it. A component
root is the namespace's `Context`, around the root's element when it has
one, and every part component is made a part by the same part mixin the
namespace's mixins use. So the two mix: a mixin works inside a component
root (`<Tabs>…<button mix={tabs.tab({ value: "a" })}>`), a component works
inside a `Context`, and a listener mixin works on a component part
(`<Tabs mix={tabs.onValueChange(…)}>`). The components stay because they
carry what only a component can: an element of their own, field wiring,
hidden form inputs and portal fallbacks. Taking them away would also break
every caller. Components written by hand, like `Select` or `Slider`, use
`usePrimitive` on the same engine and dispatch the same events. Their entry
exports a namespace too.

## Options considered

1. **Keep components, add `mix` passthrough.** That's already there. It
   isn't the Remix idiom: the app can't own the element, and changes stay
   callbacks.
2. **Mixins only, like `@remix-run/ui`, and drop the components.** That's
   the purest form, but it breaks every caller, and it loses the wiring that
   only components can do: hidden inputs, `Field`, portals in old browsers.
3. **Make a Remix-style namespace the declaration of each primitive, build
   the components on it, and make DOM events the change channel for both.**
   Chosen. It's one call per primitive, as `createParts` was, it's the
   interface Remix users already know from `@remix-run/ui`, and the
   components lose nothing.

## The interface

```tsx
import { tabs } from "ui-sdk-remix/tabs"

function Settings(handle: Handle) {
  return () => (
    <tabs.Context defaultValue="general">
      <div mix={[tabs.root(), tabs.onValueChange((event) => console.log(event.value, event.reason))]}>
        <div mix={tabs.list()} aria-label="Settings">
          <button mix={[tabStyle, tabs.tab({ value: "general" })]}>General</button>
          <button mix={[tabStyle, tabs.tab({ value: "advanced" })]}>Advanced</button>
        </div>
        <div mix={tabs.panel({ value: "general" })}>…</div>
        <div mix={tabs.panel({ value: "advanced" })}>…</div>
      </div>
    </tabs.Context>
  )
}
```

`createMixins(primitive)` returns:

- `Context`: the provider. It takes the primitive's options, plus `children`.
- one mixin per slot, in camel case (`tabIcon` for `tab-icon`), whose
  argument is the slot's props.
- `<Slot>Context` per slot (`ItemContext`), which shares that slot's props
  with the parts inside.
- `on<Key>Change` and the like, one per change callback, each an `on()` mixin
  typed with the primitive's value and reasons.
- `read(handle)`: the nearest instance's state, for render.
- `primitive`, and `eventType(callback)` for the raw event name.
- `of<T>()`, on a primitive whose types depend on a type parameter: the same
  namespace, typed with `T`.

`createParts(namespace, tags)` then makes components from it:

```ts
export const tabs = createMixins(tabsPrimitive)
const parts = createParts(tabs, { root: "div", list: "div", tab: "button", panel: "div" })
export const Tabs = parts.Root // tabs.Context around a div made tabs.root()
```

Every change event is a `UiSdkChangeEvent` with `value`, `reason`, `source`,
`cause` (the DOM event behind it) and `details`. It bubbles. It's cancelable
when core's change can be canceled, and `preventDefault()` cancels it.

### Types

Core describes a primitive whose types depend on a type parameter, like a
select's value or a tree's mode, with a generic description: its options,
part props and slot states written in terms of `T`. The namespaces are typed
from it, the way `@ui-sdk/react` types `<Select<T>>`.

- **A Context infers `T` from its props**, so its callbacks are exact:
  `<tree.Context mode="multiple" onValueChange={(value) => …}>` gives
  `string[]`, and `<combobox.Context items={[{ value: 1, label: "One" }]}>`
  gives `number | null`. A range calendar rejects a single date as its
  `defaultValue`.
- **A listener or a read can't see the Context**, which may be anywhere
  around it, so it takes the widest `T` core allows, or core's default where
  it allows any type: `string` for a select's values, either of a tree's
  modes. Its value is then the honest union, `string | string[] | null` for
  a list that may be multiple, as Remix's own `AccordionValue` is, and a
  handler narrows it with `Array.isArray`.
- **`of<T>()` names `T` once** for listeners, reads and parts:
  `const sizes = select.of<Size>()` gives `Size | Size[] | null` values, and
  `sizes.item({ value: "xl" })` doesn't compile. `tree.of<"multiple">()`,
  `slider.of<number>()` and `calendar.of<"range">()` name a mode. It only
  names a type: it returns the same namespace.
- Where core has no description, or one without states, this package adds
  it: the calendar and date picker by `mode`, the toast region by its
  toaster's content (`RemixNode`, the shared `toast`'s, by default), and the
  trigger menu's filtered items.
- **List data is items, groups and separators.** `dataItems(data)`, from
  every list entry, gives the items in order as `{ value, label }`, as core
  reads them, for a reader writing the items a list state holds.
- A popup's `onPayloadChange` stays `unknown`: a payload is whatever a
  trigger or controller passes.

`test/types/namespaces.types.tsx` checks these types with `tsc`.
