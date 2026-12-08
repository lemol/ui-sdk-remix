# Native parts

A native part leaves the behavior to the browser. A `<dialog>` traps focus and
closes on Escape, an element with `popover` sits in the top layer and
dismisses itself, a `<details>` opens from its `<summary>`, an `<input>` holds
and submits its value. The part adds what the element doesn't have: one place
to read and control its state, a change event before each change that says
why and can be refused, controllers, and the pieces a browser still lacks.

Each one is an entry beside the component it mirrors, with the same names:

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

The server renders this, with nothing else:

```html
<button type="button" aria-haspopup="dialog" commandfor="…-content" command="show-modal">Settings</button>
<dialog id="…-content" closedby="any" aria-labelledby="…-title">
  <h2 id="…-title">Settings</h2>
  <button type="button" commandfor="…-content" command="close">Done</button>
</dialog>
```

That HTML opens, traps focus, closes and returns focus **before hydration,
and on a page that never hydrates**. No client entry, no script. Hydrated, the
same elements report `dialog.onOpenChange`, follow `open`, and answer a
controller.

## Is this possible? What it's built on

Yes, and without a second behavior engine. `@ui-sdk/core` exports the kernel
its own primitives are written with: `definePrimitive`, `createChange`,
`createController`, `elements`, `position`. A native part is a primitive
defined with it, in `src/native/`, and rendered by the same `createMixins` and
`createParts` as every other entry. So a native namespace has the same shape:
`Context`, a mixin per part, `on<Key>Change` events that bubble and cancel,
`read(handle)`, `controller`, `debug`, components made with `createParts`.

What differs is who does the work. A core primitive runs the pattern: it
handles keys, moves focus, draws the layer. A native primitive watches an
element that already does, and its slots follow four rules:

1. **Attributes are what's true with no script.** A slot's `attrs` hold ids,
   `commandfor`, `command`, `popovertarget`, `closedby`, `name`, `type`, the
   value a control starts with. They never hold state the browser changes on
   its own: no `data-open`, no `aria-expanded` in the HTML. Those are written
   when the part binds, and removed when it unbinds.
2. **A change is reported before it happens wherever the platform lets it.**
   A button's `command`, a dialog's `cancel`, a summary's or a checkbox's
   click are cancelable: the part takes them and goes through the store, so
   `event.preventDefault()` on the change event keeps the element as it was.
3. **What the platform does without asking is reported after, and undone if
   refused.** A popover's light dismissal, a form that closes its dialog, a
   script that sets `open`, find in page opening a `<details>`. The part
   reports it, and a frame later puts the element back to what the store
   holds: refused, or controlled and not followed.
4. **A controlled or imperative state goes through the element's own
   methods**: `showModal()`, `showPopover({ source })`, `open`, `checked`,
   `value`.

The platform doesn't say why it did something: a `cancel` event has no key in
it, a `command` has no click. Reasons and causes come from the last key,
pointer press and click the page saw (`src/internal/native-input.ts`), so
`details.reason` and `event.cause` hold the same vocabulary as elsewhere.

### Why not `@remix-run/ui`'s primitives

They were considered as the base and ruled out:

- Its 0.15.0 release moved its popover, menu, select and combobox **away**
  from native top-layer popovers, to ordinary elements rendered through a
  portal with a surface context that owns dismissal. It's a script-driven
  layer, not a native one.
- It's a second behavior engine with its own events and state. A part built
  on it couldn't share `Context`, change events, controllers or `read` with
  the rest of this package.
- It's a separate package on its own release line, not part of `remix`.

What its components do with the platform, native `<button>` and invoker
commands above all, is what these parts do too.

## The parts

| Entry | Element | The browser does | The part adds |
| --- | --- | --- | --- |
| `dialog/native`, `alert-dialog/native`, `drawer/native` | `<dialog>` | modal, focus trap, Escape, backdrop press (`closedby`), focus return, `command`/`commandfor` | `open`, cancelable changes with reasons, `onDismissAttempt`, controller with payload and `open()` result, many triggers; a drawer's `side` as `data-side` |
| `popover/native` | `[popover]` | top layer, light dismiss, `popovertarget`, focus return, anchor positioning | `open`, reasons, `side`/`align`/offsets as CSS, controller with payload, many triggers |
| `menu/native` | `[popover]` around a `focusgroup` | `command="toggle-popover"`, light dismiss, arrow keys and menu roles (`focusgroup`), focus return | `open`, reasons, items with `onSelect`, `disabled`, `closeOnSelect`; focus enters on a keyboard open; Tab closes it; controller |
| `tooltip/native`, `hover-card/native` | `[popover=hint]` | `interestfor`: hover, focus, delays, Escape | `open`, reasons, `delay`/`closeDelay` as CSS, `type`, controller |
| `collapsible/native` | `<details>` | toggling, keyboard, find in page | `open`, cancelable changes, `disabled`, controller |
| `accordion/native` | `<details name>` | one open at a time | `value`, `multiple`, `collapsible`, per-item `disabled` and callbacks, controller |
| `checkbox/native`, `switch/native` | `<input type=checkbox>` | toggling, label, form value, validation, reset | `value`, cancelable changes, `"indeterminate"`, controller |
| `radio/native`, `segmented-control/native`, `rating/native` | `<fieldset>` of radios | arrow keys, form value | `value` (a number for a rating), cancelable changes, controller |
| `input/native`, `textarea/native` | `<input>`, `<textarea>` | typing, validation, autofill, form value | `value`, cancelable changes, controller |
| `number-input/native`, `date-input/native`, `time-input/native`, `color-picker/native`, `otp-input/native`, `file-input/native` | `<input type=…>` | steppers, segments and pickers, locale, one-time-code autofill, the file chooser | a typed `value` (number or `null`, `YYYY-MM-DD`, `HH:MM`, `#rrggbb`, text, `File[]`), cancelable changes, controller |
| `select/native` | `<select>` | picker, typeahead, form value | `value` (or values with `multiple`), controller |
| `field/native` | `<label>`, a control, its texts | validation from `required`, `type`, `pattern`; `:user-invalid`; the message | `aria-invalid` and the error in the description when `:user-invalid` applies, the message as text and said aloud, `error` from the server |
| `progress/native`, `meter/native` | `<progress>`, `<meter>` | track, indicator, role | `value`, `max`, `format` as `aria-valuetext`, `state.percent`, `data-complete`, `data-indeterminate` |
| `slider/native` | `<input type=range>` | drag, keys, form value | `value`, reasons, controller |
| `button/native` | `<button>` | keyboard, forms, invoker commands | `action`, pending state |

A form control's `name`, `required`, `disabled`, `min`, `pattern` and the rest
are the element's own attributes: write them on it. Its one option that isn't
HTML is `value` (with `defaultValue`, `onValueChange`, `controller`), the same
for all of them, so a checkbox's `value` is whether it's checked.

## What the core-based entries have that these don't

A native part offers what the element can do. Where it can't, the entry
without `/native` is the one to use.

- **Dialog**: no Backdrop part (style `::backdrop`), no `presentation` as a
  sheet, no `container`, no `persistentElements`, no `initialFocus` or
  `finalFocus` (use `autofocus`; the browser returns focus), no Close
  `action`, no `confirm()`. `defaultOpen` opens it once hydrated: HTML alone
  can't open a modal.
- **Popover**: no `modal`, no `openOnHover`, no Arrow part, no
  `collisionPadding` or `anchor` option: a controller's `open({ anchor })`
  places it against any element. A dismissal by Escape or an outside press
  can't be stopped up front: canceled, the popover shows again a frame later.
- **Menu**: no submenus, checkbox or radio items, context trigger, typeahead
  or shortcuts. With no script an item can only be what HTML can do alone: a
  link, or a form's button.
- **Drawer**: no swipe, snap points or Handle part: it's a dialog that says
  its side.
- **Tooltip, hover card**: no Arrow or Shortcut part, no payload, no
  `toggleable`.
- **Accordion**: with no script, the open item can always close
  (`collapsible={false}` needs hydration), and there's no `hiddenUntilFound`
  to opt out of: `<details>` is always found.
- **Form controls**: no parts to style (indicator, thumb, track, segments,
  steppers): the element is styled itself, with `appearance: none`,
  `:checked`, `accent-color`, or `appearance: base-select` for a select's
  picker. A date is text (`YYYY-MM-DD`), a color is `#rrggbb`. No range
  slider, no scrubbing, no `autoResize` option (`field-sizing: content` in
  CSS), no slots per digit in a one-time code.
- **Field**: one control per field, and the browser's own rules: no
  `validate` function (use `setCustomValidity`), no field group or set parts
  (`<fieldset>` and `<legend>`).
- **Progress, meter**: no Track, Indicator, Label or Value parts.
- No native entry exists for what HTML has no element for: combobox, tabs,
  toast, tree, calendar, and the rest. Those need the pattern run in script.

## Browsers

Parts check for a feature on its own interface and fill in only what's
missing, once hydrated. The suite runs in Chromium and in WebKit
(`UI_SDK_BROWSER=webkit bun test test/browser/native.browser.test.ts`).

| Feature | Without it |
| --- | --- |
| Invoker commands (`command`, `commandfor`) | the trigger and Close parts call `showModal()` and `close()` on press; a menu's trigger opens and closes it, though the browser dismisses the menu for that press first |
| `closedby` | Escape goes through `cancel`; a press that starts and ends on the backdrop closes the dialog; a non-modal dialog, which gets neither, closes on Escape and on a press that starts and ends outside it |
| CSS anchor positioning | the popover is placed by script, with the same `side` and `align`; with no script it stays where the browser centers it |
| `interestfor` | the trigger opens its tooltip or hover card on hover and keyboard focus, with the same delays, and the pointer can cross onto it |
| `popover="hint"` | the tooltip or hover card is a manual popover, which Escape closes |
| `focusgroup` | a menu's items get their roles from the parts, one Tab stop, and ArrowUp, ArrowDown, Home and End |
| A click that focuses its button (Safari doesn't) | the trigger focuses itself as it's pressed, so focus returns to it on close |

Three limits aren't filled in. With no script and no `interestfor`, a
tooltip or a hover card doesn't show: its text is still the trigger's
description for a screen reader. With no script and no invoker commands, a
dialog's or a menu's trigger does nothing. With no script and no
`focusgroup`, a menu's items are reached with Tab.

## A field's error

The browser decides when a control is invalid and what the message is. Show
it in CSS, which needs no script:

```css
[data-slot="field-error"] { display: none; }
[data-slot="field"]:has(:user-invalid) [data-slot="field-error"],
[data-slot="field"][data-invalid] [data-slot="field-error"] { display: block; }
```

An Error part left empty shows the browser's message, in the browser's
language. One with content shows that: write a server's error there, and pass
it as `error`, so the control is invalid from the HTML on.

## Ids

Parts point at each other by id, and the browser follows `commandfor`,
`popovertarget` and `interestfor` as it follows `aria-labelledby`. An id you
write on a part wins, and references to it follow:

```tsx
<dialog id="settings" mix={dialog.content()}>
  <button mix={dialog.close()}>Done</button> {/* commandfor="settings" */}
</dialog>
```

A part rendered **before** the element you named can't know the id on the
server: it follows once hydrated. To have it in the HTML, write the reference
too, which wins the same way: `<button commandfor="settings" mix={dialog.trigger()}>`.

## Styling

The element's own states work with or without script: `dialog[open]`,
`:popover-open`, `details[open]`, `::backdrop`, `::details-content`,
`:checked`, `:user-invalid`. Hydrated, parts also carry `data-open` and
`data-closed`, and a trigger `aria-expanded`.

A popover and a tooltip are placed with `position-area` against their
trigger's `anchor-name`, flipping with `position-try-fallbacks`; the offsets
are margins. Where the browser's own `[popover]` styles get in the way of a
size or an alignment of yours, reset them only where anchors exist, so a
browser without them keeps its centered popover:

```css
@supports (position-area: block-end) {
  [data-slot="popover-content"] { inset: auto; margin: 0; }
}
```

To animate one closing, it has to stay in the top layer while it does:

```css
[data-slot="popover-content"] {
  transition: opacity 150ms, display 150ms, overlay 150ms;
  transition-behavior: allow-discrete;
  opacity: 0;
}
[data-slot="popover-content"]:popover-open { opacity: 1; }
@starting-style { [data-slot="popover-content"]:popover-open { opacity: 0; } }
```

`onOpenChangeComplete` runs when those transitions have finished.

### The look of `@ui-sdk/core/web.css`

A native part has the `data-slot` its counterpart has, so core's stylesheet
already reaches it: a native dialog's box, a field's label and a button are
drawn with no more CSS. What it can't draw is what the browser draws itself:
a checkbox's mark, a slider's track, a `<select>`'s picker, the bar of a
`<progress>`, the closed state of a `<dialog>` it gave `display: flex`.

Each component's page in `docs/components/` has a stylesheet for that, under
"Native entry", beside the example it styles: copy it next to core's. It
isn't in a layer, so it wins over core's `@layer ui-sdk`, and it uses only
core's `--ui-*` tokens, so it follows your theme. The preview app shows the
two side by side: its Native switch moves between a component's page and
`/native/<component>`, which have to draw the same pixels.

Four don't, by nature. A date and a time input are ordered for the reader's
own locale by the browser, not for a `locale` you pass. A number input has
no drag on its label. A color input is a swatch that opens the browser's
picker, with no area, sliders or alpha on the page. And three overlays lose a
part: no arrow on a popover, a tooltip or a hover card, and no handle on a
drawer.

## Where it lives

- `src/native/<component>.ts`: one entry per component, exported as
  `ui-sdk-remix/<component>/native`.
- `src/internal/native.ts`: feature checks, `reflect` (state attributes after
  bind), `settleLater`.
- `src/internal/native-input.ts`: the last key, press and click, for reasons.
- `src/internal/native-popover.ts`: placement as CSS, and `followPopover`,
  which keeps a `[popover]` and a store in step.
- `src/internal/native-control.ts`: `nativeControl`, the one primitive behind
  every form control. `native-radios.ts`, `native-hint.ts` and
  `native-gauge.ts` are the ones behind the radio groups, the tooltip and the
  hover card, and the progress and the meter.
- `src/primitive.tsx` has three things for them: references in `commandfor`,
  `popovertarget` and `interestfor` follow an id the app writes; `open` is a
  boolean attribute; an app's own `type` on an element wins.
- `test/server/native.test.tsx`, `test/browser/native.browser.test.ts`, and
  `test/browser/static/native.tsx`, a page served with no script.
- `preview/app/demos/public/<component>/native.tsx` and `native.css`: the
  preview's native page for the component, and the stylesheet that gives it
  core's look. `test/preview/native.browser.test.ts` compares each with the
  component's own page, pixel by pixel.
