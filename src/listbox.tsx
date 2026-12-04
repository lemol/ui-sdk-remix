import { listbox as listboxPrimitive, type ListboxOptions, type ListboxState } from "@ui-sdk/core/listbox"
import type { Handle, RemixNode } from "remix/component"
import { FieldContext, useFieldControl, withMix } from "./internal/field-context.ts"
import { FormInputs } from "./internal/lists.tsx"
import { listItemsComponent, optionsOf } from "./internal/lists-parts.tsx"
import { createMixins, createParts, provideController, usePart, usePrimitive, type PartProps } from "./primitive.tsx"

/**
 * The listbox, the Remix way: `listbox.Context` owns the behavior, each part is a
 * mixin on an element you write, and changes are DOM events. The components
 * below are made from it. @stable
 */
export const listbox = createMixins(listboxPrimitive)

const parts = createParts(listbox, {
  item: "div",
  "item-indicator": "span",
  "item-icon": "span",
  group: "div",
  "group-label": "div",
  separator: "div",
})

type AnyProps = Record<string, any>

/** An option. @stable */
export const ListboxItem = parts.Item
/** Marks a selected option; not part of its label. @stable */
export const ListboxItemIndicator = parts.ItemIndicator
/** An option's icon. @stable */
export const ListboxItemIcon = parts.ItemIcon
/** Options that belong together. @stable */
export const ListboxGroup = parts.Group
/** A group's name. @stable */
export const ListboxGroupLabel = parts.GroupLabel
/** A line between options or groups. @stable */
export const ListboxSeparator = parts.Separator

/** Renders `items` data as options, groups and separators. @stable */
export const ListboxItems = listItemsComponent(listboxPrimitive, "ListboxItems", {
  Item: ListboxItem,
  Group: ListboxGroup,
  GroupLabel: ListboxGroupLabel,
  Separator: ListboxSeparator,
}) as (handle: Handle<{ items: readonly unknown[] }>) => () => RemixNode

export type ListboxProps = ListboxOptions<any, any> &
  Omit<PartProps<"div", ListboxState>, "children" | keyof ListboxOptions<any, any>> & {
    children?: RemixNode | ((state: ListboxState) => RemixNode)
  }

/**
 * A list of options always on the page, to pick one or several with
 * `multiple`. Its value submits with a form. Inside a Field it takes the
 * field's name, disabled state, label and description.
 * @stable
 */
export function Listbox(handle: Handle<ListboxProps>) {
  const owner = usePrimitive(handle, listboxPrimitive, () => {
    const options = optionsOf(listboxPrimitive, handle.props)
    const field = FieldContext.get(handle)
    return { ...options, name: options.name ?? field?.name, disabled: options.disabled || field?.disabled } as never
  })
  const root = usePart(handle, owner, "root", "div")
  return () => {
    const field = useFieldControl(handle)
    const all = handle.props as AnyProps
    const options = optionsOf(listboxPrimitive, all)
    const props: AnyProps = {}
    for (const key in all) {
      if (!(key in options)) {
        props[key] = all[key]
      }
    }
    const { children, ...rest } = props
    owner.sync()
    provideController(handle, options.controller, owner)
    const content = (state: AnyProps) =>
      typeof children === "function"
        ? children(state)
        : (children ?? (options.items && <ListboxItems items={state.items} />))
    return (
      <>
        {root.render({}, { ...rest, children: content, mix: withMix(rest.mix, field?.mix(rest)) })}
        <FormInputs owner={owner} />
      </>
    )
  }
}

export { createListboxController } from "@ui-sdk/core/listbox"
export type * from "@ui-sdk/core/listbox"

export { dataItems, type DataItem } from "./internal/data-items.ts"
