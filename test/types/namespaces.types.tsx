/**
 * The namespaces' types, checked by `tsc` (`bun run typecheck`): each
 * `exactly<T>()(value)` fails to compile unless `value` is a `T`, neither
 * wider, narrower nor `any`, and each `@ts-expect-error` must be an error.
 */
import type { Handle, RemixNode } from "remix/component"
import { alertDialog } from "../../src/alert-dialog.ts"
import { calendar } from "../../src/calendar.tsx"
import { collapsible } from "../../src/collapsible.tsx"
import { combobox } from "../../src/combobox.tsx"
import { command } from "../../src/command.tsx"
import { datePicker } from "../../src/date-picker.tsx"
import { listbox } from "../../src/listbox.tsx"
import { dataItems, select } from "../../src/select.tsx"
import { slider } from "../../src/slider.tsx"
import { tabs } from "../../src/tabs.ts"
import { createToaster, toastRegion } from "../../src/toast.tsx"
import { tree } from "../../src/tree.tsx"
import { triggerMenu } from "../../src/trigger-menu.tsx"

type Exact<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false
const exactly =
  <Expected,>() =>
  <Actual,>(_value: Actual & (Exact<Actual, Expected> extends true ? unknown : never)) => {}

type Size = "s" | "m" | "l"
const sizes = select.of<Size>()

export const Listeners = () => (
  <>
    {/* A change's value and details are its callback's. */}
    <div
      mix={alertDialog.onOpenChange((event) => {
        exactly<boolean>()(event.value)
        exactly<string | undefined>()(event.details.returnValue)
        exactly<HTMLDivElement>()(event.currentTarget)
      })}
    />
    {/* A select's value is a string until `of<T>()` names its type, and either shape until its mode is known. */}
    <div mix={select.onValueChange((event) => exactly<string | string[] | null>()(event.value))} />
    <div mix={sizes.onValueChange((event) => exactly<Size | Size[] | null>()(event.value))} />
    {/* A mode's value, once `of<M>()` names the mode. */}
    <div mix={tree.onValueChange((event) => exactly<string | string[] | null>()(event.value))} />
    <div mix={tree.of<"multiple">().onValueChange((event) => exactly<string[]>()(event.value))} />
    <div mix={slider.of<number>().onValueChange((event) => exactly<number>()(event.value))} />
    <div mix={calendar.onValueChange((event) => exactly<string | string[] | [string, string] | null>()(event.value))} />
    <div mix={calendar.of<"range">().onValueChange((event) => exactly<[string, string] | null>()(event.value))} />
    <div mix={datePicker.of<"single">().onValueChange((event) => exactly<string | null>()(event.value))} />
  </>
)

export const Contexts = () => (
  <>
    {/* A Context infers its type parameter from its props, and types its callbacks with it. */}
    <tabs.Context defaultValue="a" onValueChange={(value) => exactly<string | null>()(value)} />
    <tree.Context mode="multiple" onValueChange={(value) => exactly<string[]>()(value)} />
    <listbox.Context multiple onValueChange={(value) => exactly<string[]>()(value)} />
    <combobox.Context
      items={[{ value: 1, label: "One" }]}
      onValueChange={(value) => exactly<number | null>()(value)}
    />
    <calendar.Context mode="multiple" onValueChange={(value) => exactly<string[] | null>()(value)} />
    {/* @ts-expect-error A range calendar's value is `[start, end]`. */}
    <calendar.Context mode="range" defaultValue="2026-01-01" />
    {/* The first page has no value. */}
    <command.PageContext>
      <div mix={command.page()} />
    </command.PageContext>
  </>
)

export const Parts = () => (
  <>
    <div mix={sizes.item({ value: "m" })} />
    {/* @ts-expect-error `of<Size>()` takes only sizes. */}
    <div mix={sizes.item({ value: "xl" })} />
  </>
)

export function Reads(handle: Handle) {
  exactly<string | string[] | null>()(select.read(handle).state.value)
  exactly<Size | Size[] | null>()(sizes.read(handle).state.value)
  // A trigger menu's filtered items are data of its type.
  exactly<{ value: string; label: string }[]>()(
    dataItems(triggerMenu.read(handle).slotState("content").items).map(({ value, label }) => ({ value, label })),
  )
  // A toast's content is its toaster's: `RemixNode`, the shared `toast`'s, until `of<T>()` names it.
  exactly<RemixNode>()(toastRegion.read(handle).slotState("region").toasts[0]!.toast.title)
  exactly<string | undefined>()(toastRegion.of<string>().read(handle).slotState("region").toasts[0]!.toast.title)
  return () => null
}

export const Toasts = () => <toastRegion.Context toaster={createToaster<string>()} label="Inbox" />

// A primitive whose types don't depend on a type parameter has no `of()`.
// @ts-expect-error
collapsible.of
// @ts-expect-error A namespace has only its slots' mixins.
collapsible.triger
