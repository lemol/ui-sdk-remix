import {
  tree as treePrimitive,
  type TreeItemData,
  type TreeItemProps,
  type TreeItemState,
  type TreeOptions,
  type TreeState,
} from "@ui-sdk/core/tree"
import type { Handle, RemixNode } from "remix/component"
import { createContext, createMixins, createParts, around, nearest, provideController, usePart, usePrimitive, watchInstance, type PartProps } from "./primitive.tsx"
import { hasChild, usePlaceContent, usePlacedContent } from "./internal/lists.tsx"
import { optionsOf } from "./internal/lists-parts.tsx"

/**
 * The tree, the Remix way: `tree.Context` owns the behavior, each part is a
 * mixin on an element you write, and changes are DOM events. The components
 * below are made from it. @stable
 */
export const tree = createMixins(treePrimitive)

const parts = createParts(tree, {
  label: "span",
  indicator: "span",
  checkbox: "span",
  group: "div",
})

type AnyProps = Record<string, any>

/**
 * Lets a group that a component of yours renders tell its item it's a
 * branch. Each item gives the groups inside it a way to register.
 */
const Grouped = createContext<(() => () => void) | null>("UiSdkTreeGrouped")

/** An item's label, which takes the focus and selection. @stable */
export const TreeItemLabel = parts.Label
/** Shows whether a branch is expanded, like a chevron. @stable */
export const TreeItemIndicator = parts.Indicator
/** A checkbox for the item, in a `checkable` tree. @stable */
export const TreeItemCheckbox = parts.Checkbox

/** A branch's children, shown while it's expanded. @stable */
export function TreeGroup(handle: Handle<Parameters<typeof parts.Group>[0]["props"]>) {
  const place = usePlaceContent(handle, Grouped)
  return () => {
    place()
    return <parts.Group {...handle.props} />
  }
}

export type TreeItemComponentProps = Omit<TreeItemProps, "parent"> &
  Omit<PartProps<"div", TreeItemState>, keyof TreeItemProps>

/**
 * An item of the tree. It's a branch when it has a TreeGroup, or `branch`
 * says so for children that load later.
 * @stable
 */
export function TreeItem(handle: Handle<TreeItemComponentProps>) {
  const item = usePart(handle, treePrimitive, "item", "div")
  const grouped = usePlacedContent(handle)
  return () => {
    const { value, branch, disabled, label, children, ...props } = handle.props as AnyProps
    const found = typeof children !== "function" && hasChild(children, TreeGroup)
    const parent = around(handle, treePrimitive, "item")?.value
    const slotProps = { value, parent, branch: branch ?? (found || grouped.placed() || undefined), disabled, label }
    return (
      <Grouped.Provider value={found ? null : grouped.register}>
        {item.render(slotProps as never, { ...props, children })}
      </Grouped.Provider>
    )
  }
}

/** Renders tree data as items, with labels, checkboxes and groups. @stable */
export function TreeItems(handle: Handle<{ items: readonly TreeItemData[] }>) {
  return () => {
    const tree = nearest(handle, treePrimitive)
    const checkable = (tree?.instance.get() as AnyProps | undefined)?.checkable
    return handle.props.items.map((item: AnyProps) => (
      <TreeItem key={item.value} value={item.value} branch={item.children !== undefined} disabled={item.disabled}>
        {checkable && <TreeItemCheckbox />}
        <TreeItemLabel render={item.href ? (props) => <a href={item.href} {...props} /> : undefined}>
          {item.label}
        </TreeItemLabel>
        {item.children && (
          <TreeGroup>
            <TreeItems items={item.children} />
          </TreeGroup>
        )}
      </TreeItem>
    ))
  }
}

export type TreeProps = TreeOptions<any> &
  Omit<PartProps<"div", TreeState>, "children" | keyof TreeOptions<any>> & { children?: RemixNode }

/**
 * A hierarchy of items that expand and collapse, like a file browser, with
 * arrow-key navigation, typeahead, selection and checkboxes. Give it items,
 * paths or data, or write its items.
 * @stable
 */
export function Tree(handle: Handle<TreeProps>) {
  const owner = usePrimitive(handle, treePrimitive, () => optionsOf(treePrimitive, handle.props) as never)
  const root = usePart(handle, owner, "root", "div")
  const watch = watchInstance(handle)
  return () => {
    const all = handle.props as AnyProps
    const options = optionsOf(treePrimitive, all)
    const props: AnyProps = {}
    for (const key in all) {
      if (!(key in options)) {
        props[key] = all[key]
      }
    }
    const { children, ...rest } = props
    owner.sync()
    provideController(handle, options.controller, owner)
    watch(owner)
    const data = (owner.api as AnyProps).internal.items() as TreeItemData[] | undefined
    const content = children ?? (data && <TreeItems items={data} />)
    return root.render({}, { ...rest, children: content })
  }
}

export {
  createTreeController,
  toggleTreeChecked,
  treeCheckedStates,
  treeFromPaths,
  visibleTreeRows,
} from "@ui-sdk/core/tree"
export type * from "@ui-sdk/core/tree"
