import {
  select as selectPrimitive,
  type SelectContentProps,
  type SelectContentState,
  type SelectEmptyState,
  type SelectItemIconProps,
  type SelectItemIconState,
  type SelectItemTextState,
  type SelectOptions,
  type SelectSelectAllState,
  type SelectTriggerProps,
  type SelectTriggerState,
  type SelectValueProps,
  type SelectValueState,
} from "@ui-sdk/core/select"
import { selectItemIcons, selectSelectAll } from "@ui-sdk/core/renderer"
import type { Handle, RemixNode } from "remix/component"
import { useFieldControl, withMix } from "./internal/field-context.ts"
import {
  emptyPart,
  itemIcon,
  itemText,
  listContent,
  listItemsComponent,
  listList,
  listRoot,
  selectAll,
  valueIcon,
} from "./internal/lists-parts.tsx"
import {
  controllerTarget,
  createMixins, createParts,
  HandleScope,
  nearest,
  PartView,
  renderElement,
  type PartProps,
} from "./primitive.tsx"

/**
 * The select, the Remix way: `select.Context` owns the behavior, each part is a
 * mixin on an element you write, and changes are DOM events. The components
 * below are made from it. @stable
 */
export const select = createMixins(selectPrimitive, [selectItemIcons, selectSelectAll])

const parts = createParts(select, {
  label: "div",
  input: "input",
  status: "div",
  item: "div",
  "item-indicator": "span",
  group: "div",
  "group-label": "div",
  separator: "div",
  clear: "button",
  arrow: "div",
})

type Children<State> = RemixNode | ((state: State) => RemixNode)

/** A list item. @stable */
export const SelectItem = parts.Item
/** Marks the selected item; not part of its label. @stable */
export const SelectItemIndicator = parts.ItemIndicator
/** Items that belong together. @stable */
export const SelectGroup = parts.Group
/** A group's name. @stable */
export const SelectGroupLabel = parts.GroupLabel
/** A line between items or groups. @stable */
export const SelectSeparator = parts.Separator
/** Names the select, pointing at its trigger. @stable */
export const SelectLabel = parts.Label
/** A search input inside the content, which filters the items. @stable */
export const SelectInput = parts.Input
/** Announces loading and results to screen readers. @stable */
export const SelectStatus = parts.Status
/** Clears the value. @stable */
export const SelectClear = parts.Clear
/** An arrow that points at the trigger. @stable */
export const SelectArrow = parts.Arrow

/** Renders `items` data as items, groups and separators. @stable */
export const SelectItems = listItemsComponent(selectPrimitive, "SelectItems", {
  Item: SelectItem,
  Group: SelectGroup,
  GroupLabel: SelectGroupLabel,
  Separator: SelectSeparator,
}) as (handle: Handle<{ items: readonly unknown[] }>) => () => RemixNode

/** The list of items, which renders them from `items` unless given children. @stable */
export const SelectList = listList(selectPrimitive, "SelectList", SelectItems) as (
  handle: Handle<PartProps<"div", SelectContentState>>,
) => () => RemixNode

/**
 * The popup with the items, positioned next to the trigger. It renders where
 * it's written and goes into the browser's top layer as it opens.
 * @stable
 */
export const SelectContent = listContent(selectPrimitive, "SelectContent", () => SelectList) as (
  handle: Handle<SelectContentProps & PartProps<"div", SelectContentState>>,
) => () => RemixNode

/** The selected item's icon, beside the value. @stable */
export const SelectValueIcon = valueIcon(selectPrimitive, "SelectValueIcon", selectItemIcons) as (
  handle: Handle<PartProps<"span">>,
) => () => RemixNode

/** An item's icon, which the value shows too while it's selected. @stable */
export const SelectItemIcon = itemIcon(selectPrimitive, "SelectItemIcon", selectItemIcons) as (
  handle: Handle<SelectItemIconProps & PartProps<"span", SelectItemIconState>>,
) => () => RemixNode

/**
 * The select: a trigger that opens a list of items to pick one, or several
 * with `multiple`. The root renders no element. Inside a Field it takes the
 * field's name and disabled state.
 * @stable
 */
export const Select = listRoot({
  primitive: selectPrimitive,
  name: "Select",
  Content: SelectContent,
  decorations: new Set<unknown>([SelectItemIndicator]),
  formInputs: true,
}) as (handle: Handle<SelectOptions<any, any> & { children?: RemixNode }>) => () => RemixNode

const unselected = { value: null, label: "", labels: [], placeholder: true }

/**
 * The selected item's label, or the placeholder. The trigger shows it unless
 * given children.
 * @stable
 */
export function SelectValue(
  handle: Handle<SelectValueProps & Omit<PartProps<"span", SelectValueState>, "children"> & { children?: Children<SelectValueState> }>,
) {
  const view = new PartView(handle, "value")
  return () => {
    const { placeholder, maxLabels, getMoreLabel, render, children, ...props } = handle.props
    const owner = nearest(handle, selectPrimitive)
    if (!owner) {
      return renderElement(
        "span",
        { ...props, children: typeof children === "function" ? null : (children ?? placeholder ?? null) },
        render,
        unselected,
      )
    }
    const content = (state: SelectValueState) =>
      typeof children === "function"
        ? children(state)
        : (children ??
          (state.placeholder
            ? (placeholder ?? (owner.instance.get() as { placeholder?: string }).placeholder ?? null)
            : state.label))
    return view.render(owner, { placeholder, maxLabels, getMoreLabel }, { ...props, children: content, render }, "span")
  }
}

/**
 * The button that opens the list, showing the value unless given children.
 * With `controller` it can be rendered outside the Select. Inside a Field it
 * takes the field's label and description.
 * @stable
 */
export function SelectTrigger(handle: Handle<SelectTriggerProps & PartProps<"button", SelectTriggerState>>) {
  const view = new PartView(handle, "trigger")
  return () => {
    const { disabled, controller, render, children, ...props } = handle.props
    const field = useFieldControl(handle)
    const element = { ...props, mix: withMix(props.mix, field?.mix(props)) }
    const owner = controller ? controllerTarget(handle, controller) : nearest(handle, selectPrimitive)
    if (!owner) {
      if (!controller) {
        throw new Error("<SelectTrigger> must be used inside <Select>.")
      }
      return renderElement("button", { type: "button", disabled, ...element, children }, render, {
        open: false,
        disabled: !!disabled,
        readOnly: false,
        required: false,
        placeholder: true,
      })
    }
    const node = view.render(
      owner,
      { disabled, named: !!field || props["aria-labelledby"] != null },
      { ...element, children: children ?? <SelectValue />, render },
      "button",
    )
    return controller ? <HandleScope handle={owner}>{node}</HandleScope> : node
  }
}

/** Shown while no item matches the search. @stable */
export const SelectEmpty = emptyPart(selectPrimitive, "SelectEmpty") as (
  handle: Handle<Omit<PartProps<"div", SelectEmptyState>, "children"> & { children?: Children<SelectEmptyState> }>,
) => () => RemixNode

/** An item's text, which highlights what matches the search. @stable */
export const SelectItemText = itemText(selectPrimitive, "SelectItemText") as (
  handle: Handle<Omit<PartProps<"span", SelectItemTextState>, "children"> & { children?: Children<SelectItemTextState> }>,
) => () => RemixNode

/** An item that selects every item, or every item of its group, in a multiple select. @stable */
export const SelectSelectAll = selectAll(selectPrimitive, "SelectSelectAll", selectSelectAll) as (
  handle: Handle<PartProps<"div", SelectSelectAllState>>,
) => () => RemixNode

export { createSelectController } from "@ui-sdk/core/select"
export type * from "@ui-sdk/core/select"

export { dataItems, type DataItem } from "./internal/data-items.ts"
