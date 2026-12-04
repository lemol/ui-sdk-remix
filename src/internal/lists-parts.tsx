import type { Primitive } from "@ui-sdk/core"
import { present as isPresent, schemaOf, selectAllKey } from "@ui-sdk/core/renderer"
import { ref, type Handle, type RemixNode } from "remix/component"
import {
  around,
  ContainerContext,
  createContext,
  Portal,
  HandleScope,
  nearest,
  PartView,
  provideController,
  renderElement,
  usePrimitive,
  type PrimitiveHandle,
} from "../primitive.tsx"
import { FieldContext, useFieldControl, withMix } from "./field-context.ts"
import {
  FormInputs,
  hasChild,
  learnLabels,
  listItems,
  markSegments,
  notLabel,
  Placed,
  textToMark,
  usePlacedContent,
  usePlaceContent,
  type ListParts,
} from "./lists.tsx"

/*
 * Factories for the parts Select, Combobox, Autocomplete, Listbox and Command
 * share, written by hand because they add hidden inputs, sheets and data
 * lists to what a generated part does.
 */

type AnyProps = Record<string, any>
type Component = (handle: Handle<any>) => () => RemixNode

/** Splits props into a slot's own props and the element's. */
export function splitSlot(primitive: Primitive, slot: string, props: AnyProps): [AnyProps, AnyProps] {
  const own = schemaOf(primitive).slots[slot] ?? {}
  const named: AnyProps = {}
  const rest: AnyProps = {}
  for (const key in props) {
    ;(key in own ? named : rest)[key] = props[key]
  }
  return [named, rest]
}

/** Picks the primitive's options out of a root's props. */
export function optionsOf(primitive: Primitive, props: AnyProps): AnyProps {
  const options: AnyProps = {}
  for (const key in schemaOf(primitive).options) {
    if (key in props) {
      options[key] = props[key]
    }
  }
  return options
}

/** The nearest instance of `primitive`, or an error naming the part and its root. */
export function ownerOf<P extends Primitive>(handle: Handle<any, any>, primitive: P, part: string): PrimitiveHandle<P> {
  const owner = nearest(handle, primitive)
  if (!owner) {
    throw new Error(`<${part}> must be used inside <${rootName(primitive)}>.`)
  }
  return owner
}

export const rootName = (primitive: Primitive) =>
  (primitive.name ?? "").replace(/(^|-)(\w)/g, (_, _dash, char: string) => char.toUpperCase())

const named = <T extends Function>(component: T, name: string): T => {
  Object.defineProperty(component, "name", { value: name })
  return component
}

/**
 * A list root that renders no element: Select, Combobox and Autocomplete. It
 * makes the instance, with a Field's name and disabled state, learns its
 * items' labels from its children, renders its own content from `items`
 * while none is placed, and renders the hidden form inputs.
 */
/**
 * Where a sheet's header is, for the input to move into through a portal:
 * a sheet shows the input above its list.
 */
class SheetHeader {
  el: HTMLElement | null = null
  #listeners = new Set<() => void>()
  set(el: HTMLElement | null) {
    if (el !== this.el) {
      this.el = el
      this.#listeners.forEach((listener) => listener())
    }
  }
  listen(handle: Handle<any, any>) {
    const listener = () => queueMicrotask(() => !handle.signal.aborted && void handle.update())
    this.#listeners.add(listener)
    handle.signal.addEventListener("abort", () => this.#listeners.delete(listener), { once: true })
  }
}

const SheetHeaderContext = createContext<SheetHeader | null>("UiSdkSheetHeader")

export function listRoot(config: {
  primitive: Primitive
  name: string
  Content: Component
  decorations?: Set<unknown>
  formInputs: boolean
}): Component {
  const { primitive, Content, decorations, formInputs } = config
  function Root(handle: Handle<AnyProps>) {
    const owner = usePrimitive(handle, primitive, () => {
      const options = optionsOf(primitive, handle.props)
      delete options.container
      const field = FieldContext.get(handle)
      return {
        ...options,
        name: options.name ?? field?.name,
        disabled: options.disabled || field?.disabled,
      } as never
    })
    const placement = usePlacedContent(handle)
    const header = new SheetHeader()
    return () => {
      const { children, items, controller } = handle.props
      owner.sync()
      provideController(handle, controller, owner)
      if (decorations) {
        learnLabels((owner.api as AnyProps).internal, children, decorations)
      }
      const own = placement.placed() || hasChild(children, Content)
      const body = (
        <HandleScope handle={owner}>
          <SheetHeaderContext.Provider value={header}>
            <Placed.Provider value={placement.register}>{children}</Placed.Provider>
            <Placed.Provider value={null}>{items && !own && <Content />}</Placed.Provider>
          </SheetHeaderContext.Provider>
          {formInputs && <FormInputs owner={owner} />}
        </HandleScope>
      )
      const { container } = handle.props
      return container === undefined ? body : <ContainerContext.Provider value={container}>{body}</ContainerContext.Provider>
    }
  }
  return named(Root, config.name)
}

/**
 * A list's popup content, positioned next to its anchor. It renders its
 * `children`, or its list from `items`, and wraps itself in the viewport
 * part while the presentation has one, like a sheet.
 */
export function listContent(primitive: Primitive, name: string, List: () => Component): Component {
  function Content(handle: Handle<AnyProps>) {
    const view = new PartView(handle, "content")
    const place = usePlaceContent(handle)
    return () => {
      place()
      const owner = ownerOf(handle, primitive, name)
      const [slotProps, rest] = splitSlot(primitive, "content", handle.props)
      // PartView portals the content into its `container`, or its root's.
      const { children, render, ...props } = rest
      const ListPart = List()
      const header = SheetHeaderContext.get(handle)
      // A sheet's header, which the input moves into.
      const hasHeader = !!header && "header" in schemaOf(primitive).slots
      const headerPart =
        hasHeader && isPresent(owner.instance.part("header", {} as never)) ? (
          <div
            mix={[
              owner.part("header" as never),
              ref((el, signal) => {
                header!.set(el as HTMLElement)
                signal.addEventListener("abort", () => header!.el === el && header!.set(null), { once: true })
              }),
            ]}
          />
        ) : null
      const body = (state: AnyProps) => (
        <>
          {headerPart}
          {typeof children === "function"
            ? children(state)
            : (children ?? (state.items && (owner.instance.get() as AnyProps).items && <ListPart />))}
        </>
      )
      const viewport = isPresent(owner.instance.part("viewport", {} as never))
      const wrap = viewport
        ? (props: AnyProps, state: AnyProps) => (
            <div mix={owner.part("viewport" as never)}>{renderElement("div", props, render, state)}</div>
          )
        : render
      return view.render(owner, slotProps, { ...props, children: body, render: wrap }, "div")
    }
  }
  return named(Content, name)
}

/** The list inside a popup, rendering its items from `items` unless given children. */
export function listList(primitive: Primitive, name: string, Items: Component): Component {
  const fromItems = (state: AnyProps) => <Items items={state.items} />
  function List(handle: Handle<AnyProps>) {
    const view = new PartView(handle, "list")
    return () => {
      const owner = ownerOf(handle, primitive, name)
      const { children = fromItems, ...props } = handle.props
      return view.render(owner, {}, { ...props, children }, "div")
    }
  }
  return named(List, name)
}

/** Renders `items` data with a list's parts. `keyOf` defaults to the instance's. */
export function listItemsComponent(
  primitive: Primitive,
  name: string,
  parts: ListParts,
  keyOf?: (value: unknown) => string,
): Component {
  function Items(handle: Handle<{ items?: readonly unknown[] }>) {
    return () => {
      const owner = ownerOf(handle, primitive, name)
      return listItems(handle.props.items ?? [], parts, keyOf ?? (owner.api as AnyProps).internal.keyOf)
    }
  }
  return named(Items, name)
}

/** An item's text, which highlights what matches the query unless given children. */
export function itemText(primitive: Primitive, name: string): Component {
  const itemName = `${rootName(primitive)}Item`
  function ItemText(handle: Handle<AnyProps>) {
    const view = new PartView(handle, "item-text")
    return () => {
      const owner = ownerOf(handle, primitive, name)
      const item = around(handle, primitive, "item")
      if (!item) {
        throw new Error(`<${name}> must be used inside <${itemName}>.`)
      }
      const { children, ...props } = handle.props
      const part = { id: item.value, text: textToMark(children, item.label ?? item.value) }
      const content =
        typeof children === "function" ? children : (state: AnyProps) => markSegments(state.segments ?? [])
      return view.render(owner, part, { ...props, children: content }, "span")
    }
  }
  return named(ItemText, name)
}

/** Shown while the list has no items to show; children may be a function of its state. */
export function emptyPart(primitive: Primitive, name: string): Component {
  function Empty(handle: Handle<AnyProps>) {
    const view = new PartView(handle, "empty")
    return () => {
      const owner = ownerOf(handle, primitive, name)
      const [slotProps, rest] = splitSlot(primitive, "empty", handle.props)
      const { children, ...props } = rest
      const content = (state: AnyProps) =>
        typeof children === "function" ? children(state) : state.empty ? children : null
      return view.render(owner, slotProps, { ...props, children: content }, "div")
    }
  }
  return named(Empty, name)
}

/** An item's icon, which the trigger's value can show too. Not part of the item's label. */
export function itemIcon(primitive: Primitive, name: string, extension: unknown): Component {
  function ItemIcon(handle: Handle<AnyProps>) {
    const view = new PartView(handle, "item-icon")
    const id = `ui-sdk-${handle.id}`
    return () => {
      const owner = ownerOf(handle, primitive, name)
      ;(owner.instance as AnyProps).use(extension)
      const { mirror, ...props } = handle.props
      const part = { id, mirror, item: around(handle, primitive, "item")?.value }
      return view.render(owner, part, props, "span")
    }
  }
  return notLabel(named(ItemIcon, name))
}

/** The selected item's icon, beside the trigger's value. Renders nothing outside the root. */
export function valueIcon(primitive: Primitive, name: string, extension: unknown): Component {
  function ValueIcon(handle: Handle<AnyProps>) {
    const view = new PartView(handle, "value-icon")
    return () => {
      const owner = nearest(handle, primitive)
      if (!owner) {
        return null
      }
      ;(owner.instance as AnyProps).use(extension)
      return view.render(owner, {}, handle.props, "span")
    }
  }
  return named(ValueIcon, name)
}

/** An item that selects every item, or every item of its group. */
export function selectAll(primitive: Primitive, name: string, extension: unknown): Component {
  function SelectAll(handle: Handle<AnyProps>) {
    const view = new PartView(handle, "select-all")
    return () => {
      const owner = ownerOf(handle, primitive, name)
      ;(owner.instance as AnyProps).use(extension)
      const part = { id: selectAllKey(around(handle, primitive, "group")?.id as string | undefined) }
      return view.render(owner, part, handle.props, "div")
    }
  }
  return named(SelectAll, name)
}

/** A list's text input, which joins a Field. */
export function listInput(primitive: Primitive, name: string): Component {
  function Input(handle: Handle<AnyProps>) {
    const view = new PartView(handle, "input")
    let listening: SheetHeader | undefined
    return () => {
      const owner = ownerOf(handle, primitive, name)
      const field = useFieldControl(handle)
      const props = handle.props
      const input = view.render(owner, {}, { ...props, mix: withMix(props.mix, field?.mix(props)) }, "input")
      // In a sheet, the input renders in the sheet's header, above the list.
      const header = SheetHeaderContext.get(handle)
      if (header && header !== listening) {
        listening = header
        header.listen(handle)
      }
      return header?.el ? <Portal container={header.el}>{input}</Portal> : input
    }
  }
  return named(Input, name)
}
