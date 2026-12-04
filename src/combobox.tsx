import {
  combobox as comboboxPrimitive,
  type ComboboxChipsOverflowState,
  type ComboboxChipState,
  type ComboboxContentProps,
  type ComboboxContentState,
  type ComboboxCreateProps,
  type ComboboxCreateState,
  type ComboboxEmptyState,
  type ComboboxInputState,
  type ComboboxItemIconProps,
  type ComboboxItemIconState,
  type ComboboxItemTextState,
  type ComboboxOptions,
  type ComboboxSelectAllState,
  type ComboboxValueProps,
  type ComboboxValueState,
} from "@ui-sdk/core/combobox"
import { comboboxChips, comboboxCreate, comboboxItemIcons, comboboxSelectAll } from "@ui-sdk/core/renderer"
import type { Handle, RemixNode } from "remix/component"
import {
  emptyPart,
  itemIcon,
  itemText,
  listContent,
  listInput,
  listItemsComponent,
  listList,
  listRoot,
  ownerOf,
  selectAll,
  valueIcon,
} from "./internal/lists-parts.tsx"
import { createContext, createMixins, createParts, PartView, type PartProps } from "./primitive.tsx"

/**
 * The combobox, the Remix way: `combobox.Context` owns the behavior, each part is a
 * mixin on an element you write, and changes are DOM events. The components
 * below are made from it. @stable
 */
export const combobox = createMixins(comboboxPrimitive, [comboboxChips, comboboxCreate, comboboxItemIcons, comboboxSelectAll])

const parts = createParts(combobox, {
  label: "label",
  trigger: "button",
  item: "div",
  "item-indicator": "span",
  group: "div",
  "group-label": "div",
  separator: "div",
  status: "div",
  clear: "button",
  arrow: "div",
})

type Children<State> = RemixNode | ((state: State) => RemixNode)
type Component<Props> = (handle: Handle<Props>) => () => RemixNode
type AnyProps = Record<string, any>

/** Names the combobox, pointing at its input. @stable */
export const ComboboxLabel = parts.Label
/** A button that opens the list. @stable */
export const ComboboxTrigger = parts.Trigger
/** A list item. @stable */
export const ComboboxItem = parts.Item
/** Marks a selected item; not part of its label. @stable */
export const ComboboxItemIndicator = parts.ItemIndicator
/** Items that belong together. @stable */
export const ComboboxGroup = parts.Group
/** A group's name. @stable */
export const ComboboxGroupLabel = parts.GroupLabel
/** A line between items or groups. @stable */
export const ComboboxSeparator = parts.Separator
/** Announces loading and results to screen readers. @stable */
export const ComboboxStatus = parts.Status
/** Clears the value and the query. @stable */
export const ComboboxClear = parts.Clear
/** An arrow that points at the input. @stable */
export const ComboboxArrow = parts.Arrow

/** Renders `items` data as items, groups and separators. @stable */
export const ComboboxItems = listItemsComponent(comboboxPrimitive, "ComboboxItems", {
  Item: ComboboxItem,
  Group: ComboboxGroup,
  GroupLabel: ComboboxGroupLabel,
  Separator: ComboboxSeparator,
}) as Component<{ items: readonly unknown[] }>

/** The list of items, which renders the matching ones from `items` unless given children. @stable */
export const ComboboxList = listList(comboboxPrimitive, "ComboboxList", ComboboxItems) as Component<
  PartProps<"div", ComboboxContentState>
>

/**
 * The popup with the items, positioned next to the input. It renders where
 * it's written and goes into the browser's top layer as it opens.
 * @stable
 */
export const ComboboxContent = listContent(comboboxPrimitive, "ComboboxContent", () => ComboboxList) as Component<
  ComboboxContentProps & PartProps<"div", ComboboxContentState>
>

/**
 * A text input that filters a list to pick one item, or several with
 * `multiple`. The root renders no element. Inside a Field it takes the
 * field's name and disabled state.
 * @stable
 */
export const Combobox = listRoot({
  primitive: comboboxPrimitive,
  name: "Combobox",
  Content: ComboboxContent,
  decorations: new Set<unknown>([ComboboxItemIndicator]),
  formInputs: true,
}) as Component<ComboboxOptions<any, any> & { children?: RemixNode }>

/** The text input the query is typed in. Inside a Field it takes the field's label and description. @stable */
export const ComboboxInput = listInput(comboboxPrimitive, "ComboboxInput") as Component<
  PartProps<"input", ComboboxInputState>
>

/** An item's text, which highlights what matches the query. @stable */
export const ComboboxItemText = itemText(comboboxPrimitive, "ComboboxItemText") as Component<
  Omit<PartProps<"span", ComboboxItemTextState>, "children"> & { children?: Children<ComboboxItemTextState> }
>

/** An item that selects every item, or every item of its group. @stable */
export const ComboboxSelectAll = selectAll(comboboxPrimitive, "ComboboxSelectAll", comboboxSelectAll) as Component<
  PartProps<"div", ComboboxSelectAllState>
>

/** An item's icon, which the value shows too while it's selected. @stable */
export const ComboboxItemIcon = itemIcon(comboboxPrimitive, "ComboboxItemIcon", comboboxItemIcons) as Component<
  ComboboxItemIconProps & PartProps<"span", ComboboxItemIconState>
>

/** The selected item's icon, beside the input. @stable */
export const ComboboxValueIcon = valueIcon(comboboxPrimitive, "ComboboxValueIcon", comboboxItemIcons) as Component<
  PartProps<"span">
>

/** Shown while no item matches the query. @stable */
export const ComboboxEmpty = emptyPart(comboboxPrimitive, "ComboboxEmpty") as Component<
  Omit<PartProps<"div", ComboboxEmptyState>, "children"> & { children?: Children<ComboboxEmptyState> }
>

const create = (state: ComboboxCreateState) => `Create “${state.query}”`

/** An item that creates a value from the query, shown while no item matches it exactly. @stable */
export function ComboboxCreate(
  handle: Handle<
    ComboboxCreateProps & Omit<PartProps<"div", ComboboxCreateState>, "children"> & { children?: Children<ComboboxCreateState> }
  >,
) {
  const view = new PartView(handle, "create")
  return () => {
    const owner = ownerOf(handle, comboboxPrimitive, "ComboboxCreate")
    ;(owner.instance as AnyProps).use(comboboxCreate)
    const { onCreate, minLength, children = create, ...props } = handle.props as AnyProps
    return view.render(owner, { onCreate, minLength }, { ...props, children }, "div")
  }
}

/** The selected items' labels, as text. Renders no element of its own. @stable */
export function ComboboxValue(handle: Handle<ComboboxValueProps & { children?: Children<ComboboxValueState> }>) {
  const view = new PartView(handle, "value")
  return () => {
    const owner = ownerOf(handle, comboboxPrimitive, "ComboboxValue")
    const { maxLabels, getMoreLabel, children } = handle.props
    const value = (_props: unknown, state: ComboboxValueState) => (
      <>{typeof children === "function" ? children(state) : (children ?? state.label)}</>
    )
    return view.render(owner, { maxLabels, getMoreLabel }, { render: value }, "span")
  }
}

const more = (state: ComboboxChipsOverflowState) => `+${state.count} more`

/** How many selected values the chips don't show. @stable */
export function ComboboxChipsOverflow(
  handle: Handle<Omit<PartProps<"span", ComboboxChipsOverflowState>, "children"> & { children?: Children<ComboboxChipsOverflowState> }>,
) {
  const view = new PartView(handle, "chips-overflow")
  return () => {
    const owner = ownerOf(handle, comboboxPrimitive, "ComboboxChipsOverflow")
    ;(owner.instance as AnyProps).use(comboboxChips)
    const { children = more, ...props } = handle.props
    return view.render(owner, {}, { ...props, children }, "span")
  }
}

/** The selected values of a multiple combobox, as chips beside the input. @stable */
export function ComboboxChips(handle: Handle<PartProps<"div">>) {
  const view = new PartView(handle, "chips")
  return () => {
    const owner = ownerOf(handle, comboboxPrimitive, "ComboboxChips")
    ;(owner.instance as AnyProps).use(comboboxChips)
    return view.render(owner, {}, handle.props, "div")
  }
}

const Chip = createContext<{ value: unknown } | null>("UiSdkComboboxChip")
const label = (state: ComboboxChipState) => state.label

/** One selected value, shown as a chip. @stable */
export function ComboboxChip(
  handle: Handle<{ value: unknown } & Omit<PartProps<"div", ComboboxChipState>, "children"> & { children?: Children<ComboboxChipState> }>,
) {
  const view = new PartView(handle, "chip")
  return () => {
    const owner = ownerOf(handle, comboboxPrimitive, "ComboboxChip")
    ;(owner.instance as AnyProps).use(comboboxChips)
    const { value, children = label, ...props } = handle.props
    const part = { id: (owner.api as AnyProps).internal.keyOf(value), value }
    return <Chip.Provider value={{ value }}>{view.render(owner, part, { ...props, children }, "div")}</Chip.Provider>
  }
}

/** Removes its chip's value. @stable */
export function ComboboxChipRemove(handle: Handle<PartProps<"button">>) {
  const view = new PartView(handle, "chip-remove")
  return () => {
    const owner = ownerOf(handle, comboboxPrimitive, "ComboboxChipRemove")
    ;(owner.instance as AnyProps).use(comboboxChips)
    const chip = Chip.get(handle)
    if (!chip) {
      throw new Error("<ComboboxChipRemove> must be used inside <ComboboxChip>.")
    }
    const part = { id: (owner.api as AnyProps).internal.keyOf(chip.value), value: chip.value }
    return view.render(owner, part, handle.props, "button")
  }
}

export { createComboboxController } from "@ui-sdk/core/combobox"
export type * from "@ui-sdk/core/combobox"

export { dataItems, type DataItem } from "./internal/data-items.ts"
