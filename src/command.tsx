import {
  command as commandPrimitive,
  type CommandEmptyState,
  type CommandItemProps,
  type CommandItemState,
  type CommandItemTextState,
  type CommandListState,
  type CommandOptions,
  type CommandShortcutState,
  type CommandState,
} from "@ui-sdk/core/command"
import type { Handle, RemixNode } from "remix/component"
import { hasChild, Placed, usePlaceContent, usePlacedContent } from "./internal/lists.tsx"
import { emptyPart, itemText, optionsOf, ownerOf } from "./internal/lists-parts.tsx"
import {
  around,
  createContext,
  createMixins, createParts,
  PartView,
  provideController,
  usePart,
  usePrimitive,
  type PartProps,
} from "./primitive.tsx"

/**
 * The command, the Remix way: `command.Context` owns the behavior, each part is a
 * mixin on an element you write, and changes are DOM events. The components
 * below are made from it. @stable
 */
export const command = createMixins(commandPrimitive)

const parts = createParts(command, {
  input: "input",
  "item-icon": "span",
  group: "div",
  "group-label": "div",
  separator: "div",
  status: "div",
})

type AnyProps = Record<string, any>
type Children<State> = RemixNode | ((state: State) => RemixNode)
type Component<Props> = (handle: Handle<Props>) => () => RemixNode

/** Whether items come from `items` data, which core filters and pages itself. */
const Data = createContext<boolean>("UiSdkCommandData")

/** The search input. @stable */
export const CommandInput = parts.Input
/** An item's icon. @stable */
export const CommandItemIcon = parts.ItemIcon
/** Items that belong together. @stable */
export const CommandGroup = parts.Group
/** A group's name. @stable */
export const CommandGroupLabel = parts.GroupLabel
/** A line between items or groups. @stable */
export const CommandSeparator = parts.Separator
/** Announces loading and results to screen readers. @stable */
export const CommandStatus = parts.Status

/**
 * An action in the list, run by a press or Enter. `onSelect` runs it, and
 * the root's `onAction` hears it too. `page` opens a page of items.
 * @stable
 */
export function CommandItem(
  handle: Handle<Partial<CommandItemProps> & Omit<PartProps<"div", CommandItemState>, "onSelect"> & AnyProps>,
) {
  const item = usePart(handle, commandPrimitive, "item", "div")
  const generated = `ui-sdk-${handle.id}`
  return () => {
    const { value, label, keywords, disabled, shortcut, page, index, onSelect, ...props } = handle.props as AnyProps
    const inside = around(handle, commandPrimitive, "page")
    const key = value ?? generated
    return item.render(
      {
        id: key,
        value: key,
        label,
        keywords,
        disabled,
        shortcut,
        page,
        index,
        onSelect,
        group: around(handle, commandPrimitive, "group")?.id,
        inPage: inside ? (inside.value ?? null) : undefined,
        data: Data.get(handle) ?? false,
      } as never,
      props,
    )
  }
}

/** Renders `items` data as items, groups and separators. @stable */
export function CommandItems(handle: Handle<{ items: readonly unknown[] }>) {
  return () => <Data.Provider value={true}>{commandItems(handle.props.items)}</Data.Provider>
}

function commandItems(items: readonly unknown[]): RemixNode {
  return items.map((entry, index) => {
    if (typeof entry === "string") {
      return (
        <CommandItem key={entry} value={entry}>
          {entry}
        </CommandItem>
      )
    }
    const record = entry as AnyProps
    if (record.type === "separator") {
      return <CommandSeparator key={`separator-${index}`} />
    }
    if (record.type === "group") {
      return (
        <CommandGroup key={`group-${record.label ?? index}`}>
          {record.label && <CommandGroupLabel>{record.label}</CommandGroupLabel>}
          {commandItems(record.items)}
        </CommandGroup>
      )
    }
    return (
      <CommandItem
        key={record.value}
        value={record.value}
        label={record.label}
        keywords={record.keywords}
        disabled={record.disabled}
        shortcut={record.shortcut}
      >
        {record.label}
      </CommandItem>
    )
  })
}

/** The list of items, rendered from `items` unless given children. @stable */
export function CommandList(
  handle: Handle<Omit<PartProps<"div", CommandListState>, "children"> & { children?: Children<CommandListState> }>,
) {
  const view = new PartView(handle, "list")
  const place = usePlaceContent(handle)
  return () => {
    place()
    const owner = ownerOf(handle, commandPrimitive, "CommandList")
    const { children, ...props } = handle.props
    const content = (state: AnyProps) =>
      typeof children === "function"
        ? children(state as CommandListState)
        : (children ?? ((owner.instance.get() as AnyProps).items ? <CommandItems items={state.items} /> : null))
    return view.render(owner, {}, { ...props, children: content }, "div")
  }
}

export type CommandProps = CommandOptions &
  Omit<PartProps<"div", CommandState>, "children" | keyof CommandOptions> & {
    children?: Children<CommandState>
  }

/**
 * A searchable list of actions, like a command palette: type to filter,
 * arrows to move, Enter to run. Put it in a Dialog for a palette that opens
 * on a shortcut.
 * @stable
 */
export function Command(handle: Handle<CommandProps>) {
  const owner = usePrimitive(handle, commandPrimitive, () => optionsOf(commandPrimitive, handle.props) as never)
  const root = usePart(handle, owner, "root", "div")
  const placement = usePlacedContent(handle)
  return () => {
    const all = handle.props as AnyProps
    const options = optionsOf(commandPrimitive, all)
    const props: AnyProps = {}
    for (const key in all) {
      if (!(key in options)) {
        props[key] = all[key]
      }
    }
    const { children, ...rest } = props
    owner.sync()
    provideController(handle, options.controller, owner)
    const own = typeof children !== "function" && (placement.placed() || hasChild(children, CommandList))
    const content = (state: AnyProps) =>
      typeof children === "function" ? (
        <Placed.Provider value={placement.register}>{children(state)}</Placed.Provider>
      ) : (
        <>
          <Placed.Provider value={placement.register}>{children}</Placed.Provider>
          <Placed.Provider value={null}>{options.items && !own && <CommandList />}</Placed.Provider>
        </>
      )
    return root.render({}, { ...rest, children: content })
  }
}

/** An item's text, which highlights what matches the search. @stable */
export const CommandItemText = itemText(commandPrimitive, "CommandItemText") as Component<
  Omit<PartProps<"span", CommandItemTextState>, "children"> & { children?: Children<CommandItemTextState> }
>

const text = (state: CommandShortcutState) => state.text

/** A shortcut's keys, as text: its own `shortcut`, or its item's. @stable */
export function CommandShortcut(
  handle: Handle<
    { shortcut?: string } & Omit<PartProps<"span", CommandShortcutState>, "children"> & {
      children?: Children<CommandShortcutState>
    }
  >,
) {
  const view = new PartView(handle, "shortcut")
  return () => {
    const owner = ownerOf(handle, commandPrimitive, "CommandShortcut")
    const { shortcut, children = text, ...props } = handle.props
    const inherited = around(handle, commandPrimitive, "item")?.shortcut as string | undefined
    return view.render(owner, { shortcut: shortcut ?? inherited }, { ...props, children }, "span")
  }
}

/**
 * Items shown only on one page: the page an item's `page` opens, or the
 * first page without a `value`. Renders no element of its own.
 * @stable
 */
export function CommandPage(handle: Handle<{ value?: string; children?: RemixNode }>) {
  const page = usePart(handle, commandPrimitive, "page", "div")
  return () => {
    const { value, children } = handle.props
    return page.render({ value } as never, { render: () => <>{children}</> })
  }
}

/** Shown while no item matches the search. @stable */
export const CommandEmpty = emptyPart(commandPrimitive, "CommandEmpty") as Component<
  Omit<PartProps<"div", CommandEmptyState>, "children"> & { children?: Children<CommandEmptyState> }
>

export { createCommandController } from "@ui-sdk/core/command"
export type * from "@ui-sdk/core/command"

export { dataItems, type DataItem } from "./internal/data-items.ts"
