/**
 * The Remix 3 renderer for UI SDK: what `@ui-sdk/react/primitive` and
 * `@ui-sdk/vue/primitive` are for their frameworks.
 *
 * Three levels, each built on the one before:
 *
 * - `createParts(primitive, tags)` returns `Root` and one component per tagged
 *   slot, the way every UI SDK adapter does.
 * - `usePrimitive(handle, primitive, () => options)` makes an instance for a
 *   component written by hand, and `usePart(handle, owner, slot)` renders one
 *   of its parts from a component of its own.
 * - `primitive.part(slot, props)` is a mixin: put it in any element's `mix`
 *   and that element becomes the part, with its attributes, its handlers and
 *   its behavior.
 *
 * It follows the Remix component model: setup runs once and keeps the
 * instance, render reads it, `handle.update()` renders again, behavior
 * attaches through `mix`, and nothing browser-only runs on a server.
 *
 * @module
 */
import type {
  Attrs,
  OptionsOf,
  Part,
  Primitive,
  PropSpec,
  PropsOf,
  SlotName,
  StateOf,
  TypesOf,
} from "@ui-sdk/core"
import {
  createListSnapshots,
  directNames,
  handlers as partHandlers,
  keep,
  attrs as partAttrs,
  partState,
  present as isPresent,
  ref as partRef,
  renderVersion,
  runBindWrites,
  sameSlotState,
  schemaOf,
  selectedKeys,
  subscribe,
  takeOwnId,
  unwatched,
  yieldToAuthor,
} from "@ui-sdk/core/renderer"
import {
  createElement,
  createMixin,
  on,
  type ElementProps,
  type Handle,
  type MixinDescriptor,
  type MixinHandle,
  type Props as HostProps,
  type RemixNode,
} from "remix/component"
import { createRangeRoot } from "remix/component"
import { portalTarget } from "@ui-sdk/core/renderer"
import { jsx } from "remix/component/jsx-runtime"

// ---------------------------------------------------------------------------
// Attributes: what core's `attrs()` hands over, as Remix host props.
// ---------------------------------------------------------------------------

/**
 * Attributes core writes as `""` that Remix would set as a property, where
 * `""` means false. They become `true`.
 */
const booleans = new Set(["hidden", "disabled", "readonly", "required", "inert", "multiple", "autofocus"])

const styles = new Map<string, Record<string, string>>()

/** `"a: b; --c: d"` as a style object, which Remix takes with kebab-case keys. */
function styleObject(css: string): Record<string, string> {
  let style = styles.get(css)
  if (style) {
    return style
  }
  style = {}
  for (const declaration of css.split(";")) {
    const index = declaration.indexOf(":")
    if (index !== -1) {
      style[declaration.slice(0, index).trim()] = declaration.slice(index + 1).trim()
    }
  }
  if (styles.size >= 500) {
    styles.clear()
  }
  styles.set(css, style)
  return style
}

/**
 * The host props a part adds to an element whose own props are `props`.
 * The author's id and the attributes core lets an author own win. Classes
 * and styles merge. Every other attribute is the part's.
 */
export function hostPatch(props: ElementProps, own: Attrs): ElementProps {
  const patch: ElementProps = {}
  const attrs = yieldToAuthor(own, (name) => props[name] != null)
  for (const name in attrs) {
    const raw = attrs[name]
    if (raw === undefined) {
      continue
    }
    if (name === "id") {
      if (props.id == null) {
        patch.id = raw
      }
      continue
    }
    if (name === "class") {
      patch.class = typeof props.class === "string" && props.class ? `${props.class} ${raw}` : raw
      continue
    }
    if (name === "style") {
      const user = props.style
      patch.style =
        user == null
          ? raw
          : typeof user === "string"
            ? `${raw};${user}`
            : { ...styleObject(raw), ...user }
      continue
    }
    if (booleans.has(name)) {
      patch[name] = name === "hidden" && raw === "until-found" ? raw : true
      continue
    }
    if (name === "checked") {
      // Core's `checked` is the default checkedness, which a form reset returns
      // to; core writes the current one itself. Remix's `checked` would control it.
      patch.defaultChecked = true
      continue
    }
    patch[name] = raw
  }
  return patch
}

function sameAttrs(a: Attrs, b: Attrs, skip?: readonly string[]): boolean {
  let aCount = 0
  for (const key in a) {
    aCount++
    if ((a[key] !== b[key] || !(key in b)) && !skip?.includes(key)) {
      return false
    }
  }
  let bCount = 0
  for (const _ in b) {
    bCount++
  }
  return aCount === bCount
}

// ---------------------------------------------------------------------------
// The part mixin: one element becomes one part.
// ---------------------------------------------------------------------------

/**
 * Remix attaches the part's handlers itself, through `on()`, so they run
 * after every handler the author put in `mix`: an author's handler that calls
 * `preventDefault()` skips the part's.
 */
const host = { by: "framework", attaches: "all" } as const

let flushQueued = false
/** Runs the writes binds queued with `afterBind`, once every part of a commit bound. */
function flushBindWrites(): void {
  if (flushQueued) {
    return
  }
  flushQueued = true
  queueMicrotask(() => {
    flushQueued = false
    runBindWrites()
  })
}

type AnyMixin = MixinDescriptor<any, any, any>

const handlerMixins = new WeakMap<Part, { source: object; mixins: AnyMixin[] }>()

function handlersOf(part: Part): AnyMixin[] {
  const source = partHandlers(part)
  const cached = handlerMixins.get(part)
  if (cached && cached.source === source) {
    return cached.mixins
  }
  const mixins: AnyMixin[] = []
  for (const type in source) {
    const handler = source[type as keyof typeof source]
    if (handler) {
      mixins.push(on<HTMLElement, "click">(type as "click", (event) => handler(event)))
    }
  }
  handlerMixins.set(part, { source, mixins })
  return mixins
}

/**
 * Calls `update`, unless the component is gone or is rendering already,
 * which reads the change. A mixin passes the signal it captured in setup,
 * since its handle's `signal` is only readable there.
 */
function safeUpdate(handle: Handle<any, any> | MixinHandle<any, any>, signal: AbortSignal = handle.signal): void {
  if (signal.aborted) {
    return
  }
  try {
    void handle.update()
  } catch {
    // The component is running its render, which reads the change itself.
  }
}

/**
 * Runs `check` once, in a microtask, however often it's asked to. A change
 * can come from a parent's render handing the instance new options, and that
 * render renders this part too: checking after it, the part finds it already
 * shows the change, rather than queueing a second render of its own.
 */
function deferred(check: () => void): () => void {
  let queued = false
  return () => {
    if (queued) {
      return
    }
    queued = true
    queueMicrotask(() => {
      queued = false
      check()
    })
  }
}

/**
 * How a part's attributes join an element's props: `hostPatch` for a part's
 * own element, where the author's id and named attributes win, or a rule of
 * its own for a part that joins an element another part renders, like a
 * field's control.
 */
export type MergeAttrs = (props: ElementProps, own: Attrs, part: Part) => ElementProps

/**
 * Makes a mixin factory that turns the element it's mixed into into a part,
 * with `merge` deciding how the part's attributes join the element's props.
 * Parts get theirs from `PrimitiveHandle.part()`; this is for helpers that
 * bind a second part to an element, like a field's control.
 */
export function createPartMixin(merge: MergeAttrs) {
  return createMixin<HTMLElement, [part: Part, slotProps?: object], ElementProps>((handle) => {
  const signal = handle.signal
  let part: Part | undefined
  // A slot's parts share one part when no `id` or `value` tells them apart,
  // like an axis's ticks, so each element reads its own props, not the part's last.
  let slotProps: object | undefined
  let node: HTMLElement | undefined
  let unbind: (() => void) | undefined
  let shown: Attrs | undefined

  const attach = () => {
    if (!part || !node || unbind) {
      return
    }
    const bound = part
    const bindTo = partRef(bound, host)
    bindTo(node)
    const check = deferred(() => {
      if (bound !== part || (shown && sameAttrs(partAttrs(bound, slotProps), shown, directNames(bound)))) {
        return
      }
      safeUpdate(handle, signal)
    })
    // Live keys never change attributes: core writes the ones that read them.
    const unsubscribe = subscribe(bound, (liveOnly) => {
      if (!liveOnly) {
        check()
      }
    })
    unbind = () => {
      unsubscribe()
      bindTo(null)
    }
    flushBindWrites()
    // Binding this part or the parts inside it may have changed what it shows already.
    check()
  }

  const detach = () => {
    unbind?.()
    unbind = undefined
  }

  handle.addEventListener("insert", (event) => {
    node = event.node
    attach()
  })
  handle.addEventListener("reclaimed", (event) => {
    node = event.node
    attach()
  })
  handle.addEventListener("remove", () => {
    detach()
    node = undefined
  })

  return (next, ...rest: unknown[]) => {
    // Remix passes the element's props after the descriptor's arguments.
    const props = rest[rest.length - 1] as ElementProps
    slotProps = rest.length > 1 ? (rest[0] as object | undefined) : undefined
    if (next !== part) {
      detach()
      part = next
      if (node) {
        handle.queueTask(() => attach())
      }
    }
    takeOwnId(next, props.id)
    const own = partAttrs(next, slotProps)
    shown = own
    const patch = merge(props, own, next)
    if ("value" in patch && props.value === undefined && editable.has(handle.element as unknown as string)) {
      // Core's `value` on a text control is its default: core writes the live
      // value itself. As Remix's `value` it would control the field, putting it
      // back after every keystroke, so it goes in as `defaultValue`.
      patch.defaultValue = patch.value
      delete patch.value
    }
    return createElement(handle.element, { ...patch, mix: handlersOf(next) })
  }
  })
}

const editable = new Set(["input", "textarea"])

const partMixinFactory = createPartMixin((props, own) => hostPatch(props, own))

/**
 * Makes the element it's mixed into a part: renders the part's attributes,
 * on a server too, binds its behavior once the element is in the page,
 * attaches its handlers after the author's, and renders the attributes again
 * when they change. Get one from `PrimitiveHandle.part()`; this is for a part
 * a framework-level helper already resolved.
 */
export function partMixin(part: Part): MixinDescriptor<HTMLElement, [part: Part, slotProps?: object], ElementProps> {
  return partMixinFactory(part)
}

// ---------------------------------------------------------------------------
// Instances
// ---------------------------------------------------------------------------

const kindOf = (spec: PropSpec | undefined): string | undefined =>
  typeof spec === "object" && spec !== null ? (spec as { kind: string }).kind : (spec as string | undefined)

type Fn = (...args: unknown[]) => unknown

/**
 * Reads options for an instance, with callbacks and actions swapped for
 * functions that keep their identity and call the newest one, so a parent
 * that passes a new arrow function on every render doesn't hand the instance
 * new options every render.
 */
function optionsReader(primitive: Primitive, read: () => object): () => Record<string, unknown> {
  const schema = schemaOf(primitive).options
  const fnKeys = Object.keys(schema).filter((key) => {
    const kind = kindOf(schema[key])
    return kind === "callback" || kind === "action"
  })
  let latest: Record<string, unknown> = {}
  const stable: Record<string, Fn> = {}
  return () => {
    const given = read() as Record<string, unknown>
    latest = given
    if (!fnKeys.length) {
      return given
    }
    const result = { ...given }
    for (const key of fnKeys) {
      if (typeof given[key] === "function") {
        result[key] = stable[key] ??= (...args: unknown[]) => (latest[key] as Fn | undefined)?.(...args)
      }
    }
    return result
  }
}

function sameOptions(a: Record<string, unknown>, b: Record<string, unknown>): boolean {
  let count = 0
  for (const key in a) {
    count++
    if (!Object.is(a[key], b[key])) {
      return false
    }
  }
  for (const _ in b) {
    count--
  }
  return count === 0
}

/**
 * What `usePrimitive` returns, and what a root shares with its parts: one
 * object for the instance's life.
 * @stable
 */
export type PrimitiveHandle<P extends Primitive> = {
  /** The primitive it's an instance of. */
  readonly primitive: P
  /** The core instance, with its `get()`, `part()` and `api`. */
  readonly instance: ReturnType<P>
  /** The instance's state. Reading it in render renders the component again when it changes. */
  readonly state: TypesOf<P>["state"]
  /** The methods the primitive's definition declares, like Tabs' `setValue`. */
  readonly api: TypesOf<P>["api"]
  /** Whether a slot's element should exist. Reading it in render renders the component again when it changes. */
  present<S extends SlotName<P>>(slot: S, props?: PropsOf<P, S>): boolean
  /** The state a slot hands its render functions. Reading it in render renders the component again when it changes. */
  slotState<S extends SlotName<P>>(slot: S, props?: PropsOf<P, S>): StateOf<P, S>
  /**
   * The mixin that makes an element the slot's part: `<button mix={tabs.part("tab", { value: "a" })}>`.
   * It renders its own attributes again when they change; read `present`
   * and `slotState` for what decides the markup around it.
   */
  part<S extends SlotName<P>>(
    slot: S,
    props?: PropsOf<P, S>,
  ): MixinDescriptor<HTMLElement, [part: Part, slotProps?: object], ElementProps>
  /** Hands the options' newest values to the instance. Every member above does it first. */
  sync(): void
}

const emptyProps = Object.freeze({}) as Record<string, never>

/**
 * Creates an instance of a primitive for this component. Call it in setup.
 * `options` is read again whenever the handle is used in a render, so read
 * `handle.props` inside it. The instance is kept once the component is in
 * the page, and destroyed when it leaves. On a server it renders and is
 * never kept, so nothing outlives the request.
 *
 * Render its parts with `.part(slot)` mixins, or share it with parts made by
 * `createParts` or `usePart` through `<HandleScope handle={...}>`.
 *
 * @example
 * function CopyButton(handle: Handle<{ text: string }>) {
 *   let copy = usePrimitive(handle, copyButton, () => ({ text: handle.props.text }))
 *   return () => (
 *     <button mix={copy.part("root")}>{copy.state.copied ? "Copied" : "Copy"}</button>
 *   )
 * }
 * @stable
 */
export function usePrimitive<P extends Primitive>(
  handle: Handle<any, any>,
  primitive: P,
  options: () => OptionsOf<P>,
): PrimitiveHandle<P> {
  const id = `ui-sdk-${handle.id}`
  const read = optionsReader(primitive, options)
  // Remix has no reactive memo, so a data list is handed over once per array
  // given: pass a new array to change it, as with React. Recomputing on every
  // read would hand core a copy each render, and so new options each render.
  const snapshot = createListSnapshots(primitive, (compute) => {
    let done = false
    let value: ReturnType<typeof compute>
    return () => {
      if (!done) {
        done = true
        value = compute()
      }
      return value
    }
  })
  let current = snapshot({ ...read(), id })
  const instance = unwatched(() => primitive(current)) as ReturnType<P>
  if (instance.preview(current)) {
    instance.setOptions(current)
  }

  const sync = () => {
    const next = snapshot({ ...read(), id })
    if (sameOptions(next, current)) {
      return
    }
    current = next
    instance.setOptions(next)
  }

  // What this component's own render read, to render it again when that changes.
  let tracking = false
  let version = -1
  // Keyed by part, with the slot props read: parts with neither an id nor a
  // value share one core part, whose own props are whichever rendered last.
  const presences = new Map<Part, { shown: boolean; props: object }>()
  const states = new Map<Part, { snapshot: Record<string, unknown>; read: Set<string>; props: object }>()

  const track = () => {
    if (!tracking) {
      tracking = true
      handle.queueTask(() => {
        if (handle.signal.aborted) {
          return
        }
        const check = deferred(() => {
          if (renderVersion(instance) !== version) {
            return safeUpdate(handle)
          }
          for (const [part, { shown, props }] of presences) {
            if (isPresent(part, props) !== shown) {
              return safeUpdate(handle)
            }
          }
          for (const [part, seen] of states) {
            const next = partState(part, seen.props) as Record<string, unknown>
            for (const key of seen.read) {
              if (!sameSlotState(next[key], seen.snapshot[key])) {
                return safeUpdate(handle)
              }
            }
          }
        })
        const unsubscribe = instance.subscribe(check)
        check()
        handle.signal.addEventListener("abort", unsubscribe, { once: true })
      })
    }
    version = renderVersion(instance)
  }

  // A browser keeps the instance once the component committed; a server never runs tasks.
  handle.queueTask(() => {
    if (!handle.signal.aborted) {
      keep(instance)
    }
  })
  handle.signal.addEventListener("abort", () => instance.destroy(), { once: true })

  const value: PrimitiveHandle<P> = {
    primitive,
    instance,
    get state() {
      sync()
      track()
      return instance.get() as TypesOf<P>["state"]
    },
    // Read when used, since reading it wakes an asleep instance.
    get api() {
      sync()
      return instance.api as TypesOf<P>["api"]
    },
    present(slot, props) {
      sync()
      track()
      const slotProps = props ?? emptyProps
      const part = instance.part(slot, slotProps)
      const shows = isPresent(part, slotProps)
      presences.set(part, { shown: shows, props: slotProps })
      return shows
    },
    slotState(slot, props) {
      sync()
      track()
      const slotProps = props ?? emptyProps
      const part = instance.part(slot, slotProps)
      const snapshot = partState(part, slotProps) as Record<string, unknown>
      const seen = { snapshot, read: new Set<string>(), props: slotProps }
      states.set(part, seen)
      return new Proxy(snapshot, {
        get(target, key) {
          if (typeof key === "string") {
            seen.read.add(key)
          }
          return target[key as string]
        },
      }) as StateOf<P, typeof slot>
    },
    part(slot, props) {
      sync()
      return partMixinFactory(instance.part(slot, props ?? emptyProps), props ?? emptyProps)
    },
    sync,
  }
  return value
}

// ---------------------------------------------------------------------------
// Scopes: how parts find their root, and the props of the parts around them.
// ---------------------------------------------------------------------------

type Scope = {
  handle: PrimitiveHandle<Primitive>
  /** The props of the parts around, by slot, for nested parts' `from` props. */
  around: Record<string, Record<string, unknown>>
}

type ScopeProps = { value: Scope; children?: RemixNode }

type ScopeInfo = {
  Provider: (handle: Handle<ScopeProps, Scope>) => () => RemixNode
  provides: Set<string>
  keyed: Set<string>
}

const scopes = new WeakMap<Primitive, ScopeInfo>()

const pascal = (name: string) => name.replace(/(^|-)(\w)/g, (_, _dash, char: string) => char.toUpperCase())

function scopeOf(primitive: Primitive): ScopeInfo {
  let scope = scopes.get(primitive)
  if (!scope) {
    // Context is keyed by the component that provides it, so each primitive gets its own.
    function UiSdkScope(handle: Handle<ScopeProps, Scope>) {
      return () => {
        handle.context.set(handle.props.value)
        return handle.props.children
      }
    }
    scope = { Provider: UiSdkScope, provides: new Set(), keyed: new Set() }
    scopes.set(primitive, scope)
  }
  return scope
}

function readScope(handle: Handle<any, any>, primitive: Primitive): Scope | undefined {
  return handle.context.get(scopeOf(primitive).Provider as never) as Scope | undefined
}

/**
 * Shares an instance made with `usePrimitive` with the parts inside, like a
 * root that renders no element of its own.
 * @stable
 */
export function HandleScope(handle: Handle<{ handle: PrimitiveHandle<any>; children?: RemixNode }>) {
  return () => {
    const owner = handle.props.handle
    const { Provider } = scopeOf(owner.primitive)
    return <Provider value={scopeFor(owner)}>{handle.props.children}</Provider>
  }
}

/** The props of the part of `slot` around the one rendering, like an option's group. Read it in render. */
export function around(
  handle: Handle<any, any>,
  primitive: Primitive,
  slot: string,
): Record<string, unknown> | undefined {
  return readScope(handle, primitive)?.around[slot]
}

/** Marks a slot whose props the parts inside it read, for parts written by hand. */
export function sharesProps(primitive: Primitive, slot: string): void {
  scopeOf(primitive).provides.add(slot)
}

/**
 * A value shared with the components inside, the Remix way: context keyed
 * by its provider component. Read it in render with `context.get(handle)`.
 * @stable
 */
export function createContext<T>(name: string): {
  Provider: (handle: Handle<{ value: T; children?: RemixNode }, T>) => () => RemixNode
  get(handle: Handle<any, any>): T | undefined
} {
  function Provider(handle: Handle<{ value: T; children?: RemixNode }, T>) {
    return () => {
      handle.context.set(handle.props.value)
      return handle.props.children
    }
  }
  Object.defineProperty(Provider, "name", { value: name })
  return {
    Provider,
    get: (handle) => handle.context.get(Provider as never) as T | undefined,
  }
}

/**
 * Renders the component again whenever an instance's rendered state changes,
 * for a component that reads more of it than a part's state, like a form's
 * hidden inputs reading the serialized value. Call it in setup, and the
 * function it returns in render with the instance read.
 */
export function watchInstance(handle: Handle<any, any>): (owner: PrimitiveHandle<any> | undefined) => void {
  let watched: PrimitiveHandle<any> | undefined
  let unsubscribe: (() => void) | undefined
  let version: unknown
  const check = deferred(() => {
    if (watched && renderVersion(watched.instance) !== version) {
      safeUpdate(handle)
    }
  })
  handle.signal.addEventListener("abort", () => unsubscribe?.(), { once: true })
  return (owner) => {
    version = owner ? renderVersion(owner.instance) : undefined
    if (owner === watched) {
      return
    }
    watched = owner
    handle.queueTask(() => {
      unsubscribe?.()
      unsubscribe = undefined
      if (!handle.signal.aborted && watched === owner && owner) {
        unsubscribe = owner.instance.subscribe(check)
        check()
      }
    })
  }
}

// ---------------------------------------------------------------------------
// Controllers: parts outside their root, linked by the root's `controller`.
// ---------------------------------------------------------------------------

type ControllerEntry = { value: PrimitiveHandle<any> | undefined; listeners: Set<() => void> }

const controlled = new WeakMap<object, ControllerEntry>()

function controllerEntry(controller: object): ControllerEntry {
  let entry = controlled.get(controller)
  if (!entry) {
    controlled.set(controller, (entry = { value: undefined, listeners: new Set() }))
  }
  return entry
}

/**
 * Makes `owner` the instance parts given `controller` connect to, until the
 * component goes. Roots made by `createParts` do it for their `controller` option.
 */
export function provideController(handle: Handle<any, any>, controller: object | undefined, owner: PrimitiveHandle<any>) {
  if (!controller || typeof controller !== "object") {
    return
  }
  const entry = controllerEntry(controller)
  if (entry.value === owner) {
    return
  }
  entry.value = owner
  handle.queueTask(() => entry.listeners.forEach((listener) => listener()))
  handle.signal.addEventListener(
    "abort",
    () => {
      if (entry.value === owner) {
        entry.value = undefined
        entry.listeners.forEach((listener) => listener())
      }
    },
    { once: true },
  )
}

const listening = new WeakMap<Handle<any, any>, Set<object>>()

/**
 * The instance a root registered under `controller`, for a part rendered
 * outside it. The component renders again when the root comes or goes.
 */
export function controllerTarget(handle: Handle<any, any>, controller: object): PrimitiveHandle<any> | undefined {
  let heard = listening.get(handle)
  if (!heard) {
    listening.set(handle, (heard = new Set()))
  }
  if (!heard.has(controller)) {
    heard.add(controller)
    const entry = controllerEntry(controller)
    const listener = () => safeUpdate(handle)
    entry.listeners.add(listener)
    handle.signal.addEventListener("abort", () => entry.listeners.delete(listener), { once: true })
  }
  return controlled.get(controller)?.value
}

const handleScopes = new WeakMap<PrimitiveHandle<any>, Scope>()

function scopeFor(owner: PrimitiveHandle<any>): Scope {
  let scope = handleScopes.get(owner)
  if (!scope) {
    handleScopes.set(owner, (scope = { handle: owner, around: {} }))
  }
  return scope
}

/** The nearest instance of a primitive, or undefined outside its root. Read it in render. */
export function nearest<P extends Primitive>(handle: Handle<any, any>, primitive: P): PrimitiveHandle<P> | undefined {
  return readScope(handle, primitive)?.handle as PrimitiveHandle<P> | undefined
}

// ---------------------------------------------------------------------------
// Portals
// ---------------------------------------------------------------------------

/**
 * Where popups inside render: a root's `container`, or the container a portal
 * renders into, so nested popups follow it, as React's adapter does.
 */
export const ContainerContext = createContext<Element | null | undefined>("UiSdkContainer")

/**
 * Renders its children into `container`, like React's `createPortal`, keeping
 * the context around it. Without a container they render in place, which
 * suits popups: core puts them in the top layer. In a browser without a top
 * layer they go to `document.body`, as in React. Remix has no portals, so the
 * children render in a root of their own, between two markers at the end of
 * the container, and the portal renders them again whenever it renders. On a
 * server, where there's no container, they render in place.
 * @stable
 */
export function Portal(handle: Handle<{ container?: Element | null; children?: RemixNode }>) {
  let root: ReturnType<typeof createRangeRoot> | undefined
  let markers: [Comment, Comment] | undefined
  let target: Element | DocumentFragment | null = null
  const close = () => {
    root?.dispose()
    markers?.forEach((marker) => marker.remove())
    root = undefined
    markers = undefined
  }
  handle.signal.addEventListener("abort", close, { once: true })
  return () => {
    const container = handle.props.container
    const next = typeof document === "undefined" ? null : portalTarget(container ?? undefined)
    if (!next) {
      if (root) {
        handle.queueTask(close)
      }
      target = null
      return handle.props.children
    }
    const children = handle.props.children
    const inherited = container ?? undefined
    handle.queueTask(() => {
      if (handle.signal.aborted) {
        return
      }
      if (target !== next || !root) {
        close()
        target = next
        const start = document.createComment("ui-sdk-portal")
        const end = document.createComment("/ui-sdk-portal")
        next.append(start, end)
        markers = [start, end]
        root = createRangeRoot([start, end], { getContext: (type) => handle.context.get(type as never) })
      }
      root.render(
        inherited === undefined ? children : <ContainerContext.Provider value={inherited}>{children}</ContainerContext.Provider>,
      )
      root.flush()
    })
    return null
  }
}

/** Sets the container popups inside render into, when one is given. */
export function withContainer(container: Element | null | undefined, node: RemixNode): RemixNode {
  return container === undefined ? node : <ContainerContext.Provider value={container}>{node}</ContainerContext.Provider>
}

// ---------------------------------------------------------------------------
// Parts as components
// ---------------------------------------------------------------------------

type Tag = keyof JSX.IntrinsicElements

/**
 * `Omit` over each member of a union. Remix types some elements' props as a
 * union, like an `img`'s by its `role`, and a plain `Omit` would keep only the
 * keys every member shares, dropping `alt`.
 */
type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never

/**
 * Props every part takes: its element's props, `render`, and a class, style
 * and children that may be functions of the part's state.
 * @stable
 */
export type PartProps<T extends Tag, State = {}> = DistributiveOmit<HostProps<T>, "class" | "style" | "children"> & {
  /** Classes, or a function of the part's state that returns them. */
  class?: string | ((state: State) => string | undefined)
  /** Styles, or a function of the part's state that returns them. */
  style?: HostProps<T>["style"] | ((state: State) => HostProps<T>["style"])
  /** Content, or a function of the part's state that returns it. */
  children?: RemixNode | ((state: State) => RemixNode)
  /**
   * Renders your own element instead of the part's tag. Spread `props` on
   * it: they carry the part's attributes, handlers and behavior in `mix`.
   */
  render?: (props: ElementProps, state: State) => RemixNode
}

const emptyState = Object.freeze({})

/**
 * Merges element props left to right: later values win, except that classes
 * join, styles merge, and `mix` lists concatenate, so every source's mixins
 * run, earlier ones first. An undefined value never replaces a value.
 * @stable
 */
export function mergeProps(...sources: (Record<string, any> | null | undefined)[]): Record<string, any> {
  const result: Record<string, any> = {}
  for (const source of sources) {
    for (const key in source) {
      const value = source[key]
      if (value === undefined) {
        continue
      }
      const earlier = result[key]
      if (earlier === undefined) {
        result[key] = value
      } else if (key === "class" && typeof earlier === "string" && typeof value === "string") {
        result.class = earlier && value ? `${earlier} ${value}` : earlier || value
      } else if (key === "style") {
        const asObject = (style: unknown) => (typeof style === "string" ? styleObject(style) : style)
        result.style = { ...(asObject(earlier) as object), ...(asObject(value) as object) }
      } else if (key === "mix") {
        result.mix = [...(Array.isArray(earlier) ? earlier : [earlier]), ...(Array.isArray(value) ? value : [value])]
      } else {
        result[key] = value
      }
    }
  }
  return result
}

/**
 * Renders an element from a part's props: a class, style and children that
 * are functions of `state` are called with it, then `render` renders the
 * element if given, or `tag` does.
 * @stable
 */
export function renderElement(
  tag: string,
  user: Record<string, any>,
  render?: ((props: ElementProps, state: any) => RemixNode) | undefined,
  state: object = emptyState,
): RemixNode {
  const { children, class: className, style, render: _render, ...props } = user
  const resolvedClass = typeof className === "function" ? className(state) : className
  if (resolvedClass !== undefined) {
    props.class = resolvedClass
  }
  const resolvedStyle = typeof style === "function" ? style(state) : style
  if (resolvedStyle !== undefined) {
    props.style = resolvedStyle
  }
  const content = typeof children === "function" ? children(state) : children
  if (content !== undefined) {
    props.children = content
  }
  // Remix reads a key that's there but undefined as a value: an undefined
  // `value` would control an input to "". Leave out what isn't given.
  for (const name in props) {
    if (props[name] === undefined) {
      delete props[name]
    }
  }
  if (typeof render === "function") {
    return render(props, state)
  }
  const { key, ...hostProps } = props
  return jsx(tag, hostProps, key)
}

/**
 * What a part component keeps between renders: the part it last rendered,
 * what it showed and read, and its subscription.
 */
export class PartView {
  #portals: boolean | undefined
  #handle: Handle<any, any>
  #slot: string
  #part: Part | undefined
  #props: object | undefined
  #shown = false
  #snapshot: Record<string, unknown> = emptyState
  #read = new Set<string>()
  #subscribed: Part | undefined
  #selected: string | undefined
  #unsubscribe: (() => void) | undefined
  #mixin: typeof partMixinFactory

  /** `mixin` makes the part's mixin, from `createPartMixin`, for a part whose attributes join its element by a rule of their own. */
  constructor(handle: Handle<any, any>, slot: string, mixin: typeof partMixinFactory = partMixinFactory) {
    this.#handle = handle
    this.#slot = slot
    this.#mixin = mixin
    handle.signal.addEventListener("abort", () => this.#unsubscribe?.(), { once: true })
  }

  #check = deferred(() => {
    const part = this.#part
    if (!part) {
      return
    }
    if (isPresent(part, this.#props) !== this.#shown) {
      return safeUpdate(this.#handle)
    }
    if (this.#read.size) {
      const next = partState(part, this.#props) as Record<string, unknown>
      for (const key of this.#read) {
        if (!sameSlotState(next[key], this.#snapshot[key])) {
          return safeUpdate(this.#handle)
        }
      }
    }
  })

  #watch(part: Part) {
    const selected = selectedKeys(part)
    if (part === this.#subscribed && selected === this.#selected) {
      return
    }
    this.#subscribed = part
    this.#selected = selected
    this.#handle.queueTask(() => {
      this.#unsubscribe?.()
      this.#unsubscribe = undefined
      if (this.#handle.signal.aborted || this.#subscribed !== part) {
        return
      }
      this.#unsubscribe = subscribe(part, this.#check)
      this.#check()
    })
  }

  render(owner: PrimitiveHandle<Primitive>, slotProps: object, user: Record<string, any>, tag: string): RemixNode {
    owner.sync()
    // A popup's content, whose slot takes a `container`, renders through a
    // portal: into its own container, its root's, or one around it.
    this.#portals ??= "container" in (schemaOf(owner.primitive).slots[this.#slot] ?? {})
    if (this.#portals) {
      // Like React's adapter, the container decides where the content renders and isn't core's.
      const { container: own, ...rest } = slotProps as { container?: Element | null }
      const container = own !== undefined ? own : ContainerContext.get(this.#handle)
      return <Portal container={container}>{this.#renderPart(owner, rest, user, tag)}</Portal>
    }
    return this.#renderPart(owner, slotProps, user, tag)
  }

  #renderPart(owner: PrimitiveHandle<Primitive>, slotProps: object, user: Record<string, any>, tag: string): RemixNode {
    const part = owner.instance.part(this.#slot, slotProps)
    this.#part = part
    this.#props = slotProps
    const shows = isPresent(part, slotProps)
    this.#shown = shows
    this.#watch(part)
    if (!shows) {
      return null
    }
    takeOwnId(part, user.id)
    const { mix, render, ...rest } = user
    const { children, class: className, style } = user
    const needsState =
      typeof children === "function" ||
      typeof className === "function" ||
      typeof style === "function" ||
      typeof render === "function"
    let state: Record<string, unknown> = emptyState
    this.#read.clear()
    if (needsState) {
      const snapshot = partState(part, slotProps) as Record<string, unknown>
      this.#snapshot = snapshot
      const read = this.#read
      state = new Proxy(snapshot, {
        get(target, key) {
          if (typeof key === "string") {
            read.add(key)
          }
          return target[key as string]
        },
      })
    }
    const props: ElementProps = {
      ...rest,
      mix: [...(Array.isArray(mix) ? mix : mix ? [mix] : []), this.#mixin(part, slotProps)],
    }
    return renderElement(tag, props, render, state)
  }
}

/**
 * A part written by hand, from a component of its own. Call it in setup;
 * `owner` is `usePrimitive`'s handle, or the primitive, whose nearest
 * instance it renders a part of. The component renders again when the
 * part's presence or the state its render functions read changes, and the
 * part's mixin renders its attributes again on its own.
 *
 * @example
 * function RatingStar(handle: Handle<PartProps<"button"> & { value: string }>) {
 *   let star = usePart(handle, rating, "star", "button")
 *   return () => {
 *     let { value, ...props } = handle.props
 *     return star.render({ value }, props)
 *   }
 * }
 * @stable
 */
export function usePart<P extends Primitive, S extends SlotName<P>>(
  handle: Handle<any, any>,
  owner: P | PrimitiveHandle<P>,
  slot: S,
  tag: Tag = "div",
): {
  /** Renders the part with these slot props and element props, or nothing while it isn't present. */
  render(slotProps: PropsOf<P, S>, props?: PartProps<any, StateOf<P, S>> & Record<string, unknown>): RemixNode
} {
  const view = new PartView(handle, slot)
  const primitive = (typeof owner === "function" ? owner : owner.primitive) as Primitive
  return {
    render(slotProps, props = {}) {
      const scope = readScope(handle, primitive)
      const found = typeof owner === "function" ? scope?.handle : owner
      if (!found) {
        throw new Error(`The ${primitive.name} ${slot} part must be used inside its root.`)
      }
      const element = view.render(found as PrimitiveHandle<Primitive>, slotProps as object, props, tag)
      // Like React's usePart: the parts inside find this instance, and the props
      // of a slot nested parts read with `from`.
      const { Provider, provides, keyed } = scopeOf(primitive)
      const inside: Scope =
        scope?.handle === found ? scope : { handle: found as PrimitiveHandle<Primitive>, around: {} }
      const shared = slotProps as Record<string, unknown>
      const provided: Scope = provides.has(slot)
        ? {
            handle: inside.handle,
            around: { ...inside.around, [slot]: keyed.has(slot) ? { ...shared, value: shared.id } : shared },
          }
        : inside
      return provided === scope ? element : <Provider value={provided}>{element}</Provider>
    },
  }
}

// ---------------------------------------------------------------------------
// createParts
// ---------------------------------------------------------------------------

type Pascal<Name extends string> = Name extends `${infer Head}-${infer Tail}`
  ? `${Capitalize<Head>}${Pascal<Tail>}`
  : Capitalize<Name>

type PartState<P extends Primitive, S extends SlotName<P>> = unknown extends StateOf<P, S> ? {} : StateOf<P, S>

type Named<P extends Primitive, S extends SlotName<P>> = PropsOf<P, S> extends object ? PropsOf<P, S> : {}

/** A part's component, from `createParts`: the props of slot `S` of primitive `P` rendered as a `T`. */
export type PartComponent<P extends Primitive, S extends SlotName<P>, T extends Tag> = (
  handle: Handle<Named<P, S> & DistributiveOmit<PartProps<T, PartState<P, S>>, keyof Named<P, S>> & Connectable<P>>,
) => () => RemixNode

/** A part of a primitive with a `controller` option can be rendered outside its root, given the root's controller. */
type Connectable<P extends Primitive> = "controller" extends keyof OptionsOf<P>
  ? { controller?: OptionsOf<P>["controller"] }
  : {}

type RootSlot<P extends Primitive> = "root" & SlotName<P>

type RootProps<P extends Primitive, T extends Tag | undefined> = T extends Tag
  ? OptionsOf<P> &
      Named<P, RootSlot<P>> &
      DistributiveOmit<PartProps<T, PartState<P, RootSlot<P>>>, keyof OptionsOf<P> | keyof Named<P, RootSlot<P>>>
  : OptionsOf<P> & { children?: RemixNode }

/** `Root`'s component, from `createParts`. */
export type RootComponent<P extends Primitive, T extends Tag | undefined> = (
  handle: Handle<RootProps<P, T>>,
) => () => RemixNode

/**
 * The components `createParts` makes: `Root`, and one per tagged slot, named in Pascal case.
 * @stable
 */
export type Parts<P extends Primitive, Tags extends { [S in SlotName<P>]?: Tag }> = {
  Root: RootComponent<P, Tags extends { root: Tag } ? Tags["root"] : undefined>
} & {
  [S in keyof TypesOf<P>["slots"] as S extends Exclude<keyof Tags, "root"> & string
    ? Pascal<S>
    : never]: PartComponent<P, S & SlotName<P>, NonNullable<Tags[S & keyof Tags]> & Tag>
}

const fromOf = (spec: PropSpec | undefined, key: string) => {
  if (typeof spec !== "object" || spec === null || !("from" in spec)) {
    return undefined
  }
  const [slot, prop = key] = String((spec as { from: string }).from).split(".")
  return { slot: slot!, prop }
}

function split(props: Record<string, any>, schema: Record<string, unknown>): [Record<string, any>, Record<string, any>] {
  const named: Record<string, any> = {}
  const rest: Record<string, any> = {}
  for (const key in props) {
    ;(key in schema ? named : rest)[key] = props[key]
  }
  return [named, rest]
}

/**
 * Every part of a primitive as a Remix component, typed from it. `Root` makes
 * the instance from the primitive's options and shares it with the parts
 * inside it. Each slot named in `tags` becomes a component that renders that
 * tag, named in Pascal case, like `TabIcon` for `tab-icon`. Without a `root`
 * tag, `Root` renders only its children. Every part takes `mix`, `render`,
 * and a class, style and children that may be functions of its state.
 *
 * @example
 * const { Root: Tabs, List: TabsList, Tab: TabsTab, Panel: TabsPanel } = createParts(tabs, {
 *   root: "div", list: "div", tab: "button", panel: "div",
 * })
 * @stable
 */
export function createParts<P extends Primitive, const Tags extends { [S in SlotName<P>]?: Tag }>(
  primitive: P,
  tags: Tags,
): Parts<P, Tags> {
  const schema = schemaOf(primitive)
  const { Provider, provides, keyed } = scopeOf(primitive)
  for (const [slot, props] of Object.entries(schema.slots)) {
    for (const key in props) {
      const from = fromOf(props[key], key)
      if (from) {
        provides.add(from.slot)
      }
      if (kindOf(props[key]) === "key") {
        keyed.add(slot)
      }
    }
  }
  const name = pascal(primitive.name ?? "")
  const controllable = "controller" in schema.options
  const containable = "container" in schema.options
  const rootTag = (tags as Record<string, Tag | undefined>).root
  const rootOwn = schema.slots.root ?? {}
  const parts: Record<string, unknown> = {}

  function Root(handle: Handle<Record<string, any>>) {
    const owner = usePrimitive(handle, primitive, () => split(handle.props, schema.options)[0] as OptionsOf<P>)
    const scope = scopeFor(owner as PrimitiveHandle<Primitive>)
    const view = rootTag ? new PartView(handle, "root") : undefined
    return () => {
      owner.sync()
      provideController(handle, (handle.props as { controller?: object }).controller, owner)
      if (containable && (handle.props as { container?: unknown }).container !== undefined) {
        return (
          <ContainerContext.Provider value={(handle.props as { container?: Element | null }).container}>
            {renderRoot()}
          </ContainerContext.Provider>
        )
      }
      return renderRoot()
    }
    function renderRoot() {
      if (!view || !rootTag) {
        return <Provider value={scope}>{handle.props.children}</Provider>
      }
      const [, rest] = split(handle.props, schema.options)
      const [slotProps, elementProps] = split(rest, rootOwn)
      return (
        <Provider value={scope}>
          {view.render(owner as PrimitiveHandle<Primitive>, slotProps, elementProps, rootTag)}
        </Provider>
      )
    }
  }
  Object.defineProperty(Root, "name", { value: name })
  parts.Root = Root

  for (const [slot, tag] of Object.entries(tags as Record<string, Tag>)) {
    if (slot === "root") {
      continue
    }
    const own = schema.slots[slot] ?? {}
    const ownKeys = Object.keys(own)
    const ids = ownKeys.filter((key) => kindOf(own[key]) === "id")
    const key = ownKeys.find((key) => kindOf(own[key]) === "key")
    const froms = ownKeys.flatMap((prop) => {
      const from = fromOf(own[prop], prop)
      return from
        ? [{ prop, slot: from.slot, fromProp: from.prop, required: !!(own[prop] as { required?: boolean }).required }]
        : []
    })
    const partName = name + pascal(slot)

    function PartComponent(handle: Handle<Record<string, any>>) {
      const view = new PartView(handle, slot)
      return () => {
        let scope = readScope(handle, primitive)
        let props = handle.props
        let connected = false
        if (controllable && "controller" in props) {
          // A part outside its root, like a trigger elsewhere on the page, connects
          // through the root's controller, and renders plainly until the root is there.
          const { controller, ...others } = props
          props = others
          if (controller) {
            const target = controllerTarget(handle, controller)
            if (!target) {
              return renderElement(tag, split(others, own)[1], undefined, emptyState)
            }
            scope = scopeFor(target)
            connected = true
          }
        }
        if (!scope) {
          throw new Error(`<${partName}> must be used inside <${name}>.`)
        }
        const [slotProps, rest] = split(props, own)
        if (props.id !== undefined) {
          rest.id = props.id
        }
        ids.forEach((idKey, index) => {
          slotProps[idKey] ??= `ui-sdk-${handle.id}${index ? `-${index}` : ""}`
        })
        if (key) {
          slotProps.id ??= (scope.handle.api as any)?.internal?.keyOf(slotProps[key])
        }
        for (const entry of froms) {
          if (slotProps[entry.prop] !== undefined) {
            continue
          }
          const around = scope.around[entry.slot]
          if (!around && entry.required) {
            throw new Error(`<${partName}> must be used inside <${name}${pascal(entry.slot)}>.`)
          }
          slotProps[entry.prop] = around?.[entry.fromProp]
        }
        const element = view.render(scope.handle, slotProps, rest, tag)
        if (!provides.has(slot)) {
          return connected ? <Provider value={scope}>{element}</Provider> : element
        }
        const shared = keyed.has(slot) ? { ...slotProps, value: slotProps.id } : slotProps
        return (
          <Provider value={{ handle: scope.handle, around: { ...scope.around, [slot]: shared } }}>
            {element}
          </Provider>
        )
      }
    }
    Object.defineProperty(PartComponent, "name", { value: partName })
    parts[pascal(slot)] = PartComponent
  }
  return parts as Parts<P, Tags>
}
