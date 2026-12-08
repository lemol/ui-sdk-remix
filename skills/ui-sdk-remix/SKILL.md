---
name: ui-sdk-remix
description: Builds interfaces in Remix 3 apps with ui-sdk-remix. Covers choosing its components and composing their parts as mixins on your own elements, controlled values and change events, styling from state attributes, server rendering and hydration, building a component it doesn't ship from a @ui-sdk/core primitive, and testing keyboard, focus, ARIA and the server HTML. Use whenever a project has ui-sdk-remix installed or the user mentions it.
---

# Build with ui-sdk-remix

ui-sdk-remix gives Remix 3 apps accessible, unstyled components. Each entry,
like `ui-sdk-remix/tabs`, exports a namespace: `tabs.Context` owns the
state, and each part is a mixin, like `tabs.tab({ value })`, that you put on
an element you write. The mixin adds ids, ARIA, `data-*` state, keyboard
handling and focus. Changes are DOM events that bubble and can be canceled.

## Read first

The docs for the installed version ship in the package, as Markdown:

- `node_modules/ui-sdk-remix/docs/llms.txt` is the guide and the index of
  every component. Read it first.
- Then read only the pages your task needs, like
  `node_modules/ui-sdk-remix/docs/components/select.md`: its demos as code,
  how the parts nest, its keys and every prop. Don't read the whole
  `docs/components/` folder.
- For a dialog, a popover, a disclosure or a form control that has to work
  before hydration, or on a page with no script, read
  `node_modules/ui-sdk-remix/docs/native.md`: the entries under
  `ui-sdk-remix/<component>/native`, and what each can and can't do.
- For Remix itself, read `node_modules/remix/INDEX.md` and the guides it
  lists for the task, like Rendering UI and Interactivity.
- For a component the package doesn't ship, read "Your own primitives" in
  `llms.txt`, then search `node_modules/@ui-sdk/core/docs/core.md` by
  heading. It's over 300 KB, so don't read it whole.

The package exports TypeScript source. When the docs don't answer, read
the entry's file in `node_modules/ui-sdk-remix/src/`, or write a small test
that tries it. Never import from `src/internal/`.

## Rules

- **Import from entries**, like `ui-sdk-remix/select`, not from the package
  root.
- **Mixins on your own elements.** Put the namespace's `Context` around the
  parts and mix each part onto the element it belongs on, nested as the
  page's composition shows. Use the components, like `<Tabs>`, only when
  their default elements will do.
- **Default or controlled.** Give the Context `defaultValue`, or `value` with
  `onValueChange`, and call `handle.update()` in that callback. A text
  control's first value goes on the element:
  `<input mix={input.root()} defaultValue="Lisbon" />`.
- **Listen with the namespace.** Mix `ns.onValueChange(handler)` (or the
  entry's other `on…Change`) into an element around the parts.
  `event.preventDefault()` cancels the change. Events bubble, so check
  `event.target` when instances of one primitive are nested.
- **Name every control.** Use its label part, like `field.label()` or
  `dialog.title()`, or `aria-label` when there's no visible text.
- **Style from attributes.** Target `data-slot` and state attributes like
  `data-state`, `aria-selected` or `data-checked`, with `css()` or your own
  CSS. Never inline styles for state, and never select by generated ids. For
  a default look, load `@ui-sdk/core/web.css` once.
- **Absent parts stay, hidden.** A mixin can't remove its element, so a part
  that isn't present keeps it with `hidden`. Scope a class that sets
  `display` with `:not([hidden])`.
- **Remix props.** Write `class`, not `className`, and `mix` for handlers
  and behavior. Your mixins run before the part's.
- **Islands are your components.** Wrap your own component in `clientEntry`
  and start `run()` in the browser. The library's components aren't client
  entries.
- **Popups need no portal.** They render where you write them and open in
  the top layer. Pass `container` to render them elsewhere.
- **Key lists by value or id**, never by index.
- **Don't hand-roll what the package ships.** Before you write a `role=`
  attribute, look for the component in the index in `llms.txt`. A `div` with
  `role="listbox"`, `"menu"`, `"dialog"`, `"tablist"`, `"switch"`,
  `"slider"`, `"radiogroup"`, `"toolbar"` or `"tree"` next to an installed
  ui-sdk-remix is almost always a bug.
- **Comments are rare.** Write one only when a reader would get the code
  wrong without it, like a browser quirk or a trade-off, in one or two lines.

## When you're done

1. **Typecheck** with the project's `tsc`. `tsconfig.json` needs
   `"jsxImportSource": "remix/component"`.
2. **Test the server HTML.** Render the component with `renderToString` from
   `remix/component/server` and check its ARIA: labels, `aria-controls`,
   the selected or checked state, and form inputs.
3. **Test the behavior in a browser**: keyboard, focus and the change
   events. `node_modules/remix/guides/13-testing.md` covers choosing the
   boundary. Text needs 4.5:1 contrast and control edges, focus rings and
   state fills 3:1, which only a real browser can check.
4. **Report** each command you ran with its exit code, anything you couldn't
   check, and anything the docs or types got wrong or left out.

## When ui-sdk-remix has a bug

Sometimes the problem isn't in the app: a part does something its page says
it won't, an error comes from inside `ui-sdk-remix` or `@ui-sdk/core`, or a
type and its page disagree. Work around it so the task still finishes, then
tell the user, in one sentence, what looks wrong. Offer once to write it up
as an issue, and never file one without a yes.
