/**
 * Renders UI SDK primitives with Remix 3 components and mixins.
 *
 * Namespaces of mixins come first, in the shape `@remix-run/ui` gives its
 * own primitives, and everything else is built on them:
 *
 * - `createMixins(primitive)` is the declaration: a `Context` that owns the
 *   instance, a mixin per part to put on the app's own elements, a provider
 *   per slot whose props the parts inside read, and each change callback as a
 *   bubbling, cancelable DOM event with a typed `on()` mixin for it.
 * - `createParts(namespace, tags)` makes components from a namespace, for
 *   parts that come with an element of their own. Its root is the
 *   namespace's `Context`, around the root's element when it has one.
 * - `usePrimitive(handle, primitive, () => options)` makes an instance for a
 *   component written by hand, and `usePart(handle, owner, slot)` renders one
 *   of its parts from a component of its own. Both dispatch the same events.
 * - Underneath them all, `instance.part(slot, props)` is the part mixin: put
 *   it in any element's `mix` and that element becomes the part, with its
 *   attributes, its handlers and its behavior.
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
  connect as connectPart,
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
  createRangeRoot,
  on,
  Portal as RemixPortal,
  type Dispatched,
  type ElementProps,
  type Handle,
  type MixinDescriptor,
  type MixinHandle,
  type Props as HostProps,
  type RemixNode,
} from "remix/component"
import { portalTarget } from "@ui-sdk/core/renderer"
import { jsx } from "remix/component/jsx-runtime"
import type { Forwardable, Optional } from "./internal/forwardable.ts"

// ---------------------------------------------------------------------------
// Attributes: what core's `attrs()` hands over, as Remix host props.
// ---------------------------------------------------------------------------

/**
 * Attributes core writes as `""` that Remix would set as a property, where
 * `""` means false. They become `true`.
 */
const booleans = new Set(["hidden", "disabled", "readonly", "required", "inert", "multiple", "autofocus", "open"])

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
    if ((platformReferences.has(name) || name === "type") && props[name] != null) {
      // The app named the element itself, like a dialog it gave an id of its
      // own, or wrote the element's `type`, like a button that submits.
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

/**
 * Attributes that name the element the platform acts on, like the dialog a
 * button's `command` opens. Core keeps its ARIA references on an id the
 * author wrote; these follow it here.
 */
const platformReferences = new Set(["commandfor", "popovertarget", "interestfor"])

/** The ids authors wrote on parts' elements, by the id the part made, per instance. */
const ownIds = new WeakMap<object, { ids: Map<string, string>; listeners: Set<() => void> }>()

/**
 * A part's attributes with its platform references on the ids authors wrote.
 * `given` is the id on the part's own element, which the other parts of the
 * instance hear about: those rendered before it render again.
 */
function followOwnIds(part: Part, own: Attrs, given?: unknown, note = false): Attrs {
  let entry = ownIds.get(part.store)
  const made = own.id
  if (note && typeof made === "string") {
    const written = typeof given === "string" && given !== made ? given : undefined
    if (written !== entry?.ids.get(made)) {
      if (!entry) {
        ownIds.set(part.store, (entry = { ids: new Map(), listeners: new Set() }))
      }
      if (written === undefined) {
        entry.ids.delete(made)
      } else {
        entry.ids.set(made, written)
      }
      for (const listener of entry.listeners) {
        listener()
      }
    }
  }
  if (!entry?.ids.size) {
    return own
  }
  let result: Record<string, string | undefined> | undefined
  for (const name of platformReferences) {
    const id = own[name]
    const written = id === undefined ? undefined : entry.ids.get(id)
    if (written !== undefined) {
      ;(result ??= { ...own })[name] = written
    }
  }
  return result ?? own
}

/** Runs `listener` when an author's id joins or leaves the instance's parts. */
function onOwnIds(part: Part, listener: () => void): () => void {
  let entry = ownIds.get(part.store)
  if (!entry) {
    ownIds.set(part.store, (entry = { ids: new Map(), listeners: new Set() }))
  }
  const { listeners } = entry
  listeners.add(listener)
  return () => listeners.delete(listener)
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
// Change events: core's change callbacks, dispatched as DOM events.
// ---------------------------------------------------------------------------

/** What core hands a change callback with the value. */
type ChangeDetailsLike = {
  reason?: unknown
  source?: unknown
  event?: unknown
  cancel?: () => void
  canceled?: boolean
}

type ReasonOf<Details> = Details extends { reason: infer Reason } ? Reason : string | undefined
type SourceOf<Details> = Details extends { source: infer Source } ? Source : string | undefined

/**
 * A change a primitive reports, as a DOM event: what core hands its
 * `onXChange`, `onXChangeComplete` or `onXCommit` callback. It bubbles from
 * the instance's first bound part, its root when it has one. It's cancelable
 * when core's change is: `preventDefault()` cancels it, like `details.cancel()`.
 * @stable
 */
export class UiSdkChangeEvent<Value = unknown, Details = ChangeDetailsLike | undefined> extends Event {
  /** The requested value. */
  readonly value: Value
  /** Everything core reported with it, like `reason` and `source`. */
  readonly details: Details
  /** What asked for the change, like `"press"` or `"escape-key"`. */
  readonly reason: ReasonOf<Details>
  /** How: `"keyboard"`, `"mouse"`, `"touch"`, `"pen"`, `"virtual"`, `"programmatic"` or `"agent"`. */
  readonly source: SourceOf<Details>
  /** The DOM event behind the change, when there is one. */
  readonly cause: Event | undefined

  constructor(type: string, value: Value, details: Details, cancelable: boolean) {
    super(type, { bubbles: true, cancelable, composed: true })
    this.value = value
    this.details = details
    const known = (details ?? {}) as ChangeDetailsLike
    this.reason = known.reason as ReasonOf<Details>
    this.source = known.source as SourceOf<Details>
    this.cause = known.event instanceof Event ? known.event : undefined
  }
}

declare global {
  interface HTMLElementEventMap {
    [type: `ui-sdk:${string}`]: UiSdkChangeEvent
  }
}

/** Callbacks that report a change, which every instance dispatches as events. */
const changeCallback = /^on[A-Z]\w*(?:Change|ChangeComplete|Commit)$/

const kebab = (name: string) => name.replace(/[A-Z]/g, (char) => `-${char.toLowerCase()}`).replace(/^-/, "")

/** The event type a primitive's change callback dispatches: `onValueChange` on tabs is `ui-sdk:tabs-value-change`. */
export function changeEventType(primitive: Primitive, callback: string): `ui-sdk:${string}` {
  return `ui-sdk:${primitive.name}-${kebab(callback.slice(2))}`
}

/** Elements bound as parts, by instance id, with their slot: where an instance's events start. */
const boundElements = new Map<string, Map<HTMLElement, string>>()

function registerElement(part: Part, node: HTMLElement): void {
  let elements = boundElements.get(part.id)
  if (!elements) {
    boundElements.set(part.id, (elements = new Map()))
  }
  elements.set(node, part.slot)
}

function unregisterElement(part: Part, node: HTMLElement): void {
  const elements = boundElements.get(part.id)
  if (elements?.get(node) === part.slot) {
    elements.delete(node)
    if (!elements.size) {
      boundElements.delete(part.id)
    }
  }
}

/** The element an instance's events start from: its first bound slot's, in schema order, that's in the page. */
function eventTarget(instanceId: string, slots: readonly string[]): HTMLElement | undefined {
  const elements = boundElements.get(instanceId)
  if (!elements) {
    return undefined
  }
  for (const slot of slots) {
    for (const [node, bound] of elements) {
      if (bound === slot && node.isConnected) {
        return node
      }
    }
  }
  return undefined
}

/**
 * Dispatches a change callback's call as a `UiSdkChangeEvent`, unless the
 * callback prop canceled it already. `preventDefault()` cancels it.
 */
function dispatchChange(primitive: Primitive, instanceId: string, callback: string, args: unknown[]): void {
  const [value, second] = args
  const details = (second && typeof second === "object" ? second : undefined) as ChangeDetailsLike | undefined
  if (details?.canceled) {
    return
  }
  const target = eventTarget(instanceId, Object.keys(schemaOf(primitive).slots))
  if (!target) {
    return
  }
  const cancelable = typeof details?.cancel === "function"
  const event = new UiSdkChangeEvent(changeEventType(primitive, callback), value, details, cancelable)
  if (!target.dispatchEvent(event) && cancelable) {
    details!.cancel!()
  }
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
export function createPartMixin(merge: MergeAttrs, mode: PartMixinMode = {}) {
  return createMixin<HTMLElement, [part: Part, slotProps?: object], ElementProps>((handle, hostType) => {
  const signal = handle.signal
  let part: Part | undefined
  // A slot's parts share one part when no `id` or `value` tells them apart,
  // like an axis's ticks, so each element reads its own props, not the part's last.
  let slotProps: object | undefined
  let node: HTMLElement | undefined
  let unbind: (() => void) | undefined
  let shown: Attrs | undefined
  // Whether the last render showed the part, for a part that stays in the page while absent.
  let showing = true
  let watched: { part: Part; stop: () => void } | undefined
  let disconnect: (() => void) | void | undefined

  const check = deferred(() => {
    const current = part
    if (!current) {
      return
    }
    if (mode.absent && isPresent(current, slotProps) !== showing) {
      return safeUpdate(handle, signal)
    }
    if (shown && sameAttrs(followOwnIds(current, partAttrs(current, slotProps)), shown, directNames(current))) {
      return
    }
    safeUpdate(handle, signal)
  })

  /** Follows the part's changes, bound or not: an absent part hears when it comes back. */
  const watch = (current: Part) => {
    if (watched?.part === current) {
      return
    }
    watched?.stop()
    // Live keys never change attributes: core writes the ones that read them.
    const unsubscribe = subscribe(current, (liveOnly) => {
      if (!liveOnly) {
        check()
      }
    })
    const unfollow = onOwnIds(current, check)
    const stop = () => {
      unsubscribe()
      unfollow()
    }
    watched = { part: current, stop }
  }

  const attach = () => {
    if (!part || !node) {
      return
    }
    watch(part)
    if (mode.absent) {
      // Like a custom element's part, it stays in the page while absent.
      disconnect ??= connectPart(part, node)
      if (!isPresent(part, slotProps)) {
        check()
        return
      }
    }
    if (unbind) {
      return
    }
    const bound = part
    const element = node
    const bindTo = partRef(bound, host)
    bindTo(element)
    registerElement(bound, element)
    unbind = () => {
      unregisterElement(bound, element)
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

  const release = () => {
    detach()
    watched?.stop()
    watched = undefined
    disconnect?.()
    disconnect = undefined
  }

  // After this render commits. Not `handle.queueTask`: Remix asserts the mixin
  // is still bound when its task runs, and an element removed in the same
  // flush, like a toast leaving with its part, isn't.
  const afterCommit = (task: () => void) =>
    queueMicrotask(() => {
      if (!signal.aborted && node) {
        task()
      }
    })

  handle.addEventListener("insert", (event) => {
    node = event.node
    attach()
  })
  handle.addEventListener("reclaimed", (event) => {
    node = event.node
    attach()
  })
  handle.addEventListener("remove", () => {
    release()
    node = undefined
  })

  return (next, ...rest: unknown[]) => {
    // Remix passes the element's props after the descriptor's arguments.
    const props = rest[rest.length - 1] as ElementProps
    slotProps = rest.length > 1 ? (rest[0] as object | undefined) : undefined
    if (next !== part) {
      release()
      part = next
      if (node) {
        afterCommit(attach)
      }
    }
    takeOwnId(next, props.id)
    const own = followOwnIds(next, partAttrs(next, slotProps), props.id, true)
    shown = own
    const patch = merge(props, own, next)
    if ("value" in patch && props.value === undefined && editable.has(hostType as string) && !fixedValue.has(String(patch.type ?? props.type))) {
      // Core's `value` on a text control is its default: core writes the live
      // value itself. As Remix's `value` it would control the field, putting it
      // back after every keystroke, so it goes in as `defaultValue`.
      patch.defaultValue = patch.value
      delete patch.value
    }
    if (mode.absent) {
      const present = isPresent(next, slotProps)
      if (present !== showing && node) {
        // Bind as it comes, unbind as it goes, once the element shows it.
        afterCommit(() => (present ? attach() : detach()))
      }
      showing = present
      if (!present) {
        // Hidden, and without the part's handlers, until core shows it again.
        return createElement(handle.element, { ...patch, hidden: patch.hidden === "until-found" ? patch.hidden : true })
      }
    }
    return createElement(handle.element, { ...patch, mix: handlersOf(next) })
  }
  })
}

/**
 * How a part mixin treats a part that isn't present. A component never
 * renders one, so it needs nothing. A mixin can't remove its element, so
 * `absent: "hidden"` keeps it in the page with `hidden`, unbound, as UI
 * SDK's web components do.
 */
export type PartMixinMode = { absent?: "hidden" }

const editable = new Set(["input", "textarea"])
/** Inputs whose `value` is what they submit, not text being edited: it stays `value`. */
const fixedValue = new Set(["checkbox", "radio", "hidden", "submit", "button", "reset", "image", "file"])

const partMixinFactory = createPartMixin((props, own) => hostPatch(props, own))

/** The part mixin a slot mixin applies: absent parts stay, hidden. */
// The app wrote the element, so its `type`, like a form's `type="submit"`, wins over the part's default.
const placedPartMixin = createPartMixin(
  (props, own) => hostPatch(props, props.type != null && own.type !== undefined ? { ...own, type: undefined } : own),
  { absent: "hidden" },
)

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
function optionsReader(
  primitive: Primitive,
  read: () => object,
  changed?: (callback: string, args: unknown[]) => void,
): () => Record<string, unknown> {
  const schema = schemaOf(primitive).options
  const fnKeys = Object.keys(schema).filter((key) => {
    const kind = kindOf(schema[key])
    return kind === "callback" || kind === "action"
  })
  // Change callbacks are always passed, so every change reaches `changed` as an event.
  const changeKeys = changed ? fnKeys.filter((key) => kindOf(schema[key]) === "callback" && changeCallback.test(key)) : []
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
      if (changeKeys.includes(key)) {
        result[key] = stable[key] ??= (...args: unknown[]) => {
          const returned = (latest[key] as Fn | undefined)?.(...args)
          changed!(key, args)
          return returned
        }
      } else if (typeof given[key] === "function") {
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
  present<S extends SlotName<P>>(slot: S, props?: Forwardable<PropsOf<P, S>>): boolean
  /** The state a slot hands its render functions. Reading it in render renders the component again when it changes. */
  slotState<S extends SlotName<P>>(slot: S, props?: Forwardable<PropsOf<P, S>>): StateOf<P, S>
  /**
   * The mixin that makes an element the slot's part: `<button mix={tabs.part("tab", { value: "a" })}>`.
   * It renders its own attributes again when they change; read `present`
   * and `slotState` for what decides the markup around it.
   */
  part<S extends SlotName<P>>(
    slot: S,
    props?: Forwardable<PropsOf<P, S>>,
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
  options: () => Forwardable<OptionsOf<P>>,
): PrimitiveHandle<P> {
  const id = `ui-sdk-${handle.id}`
  const read = optionsReader(primitive, options, (callback, args) => dispatchChange(primitive, id, callback, args))
  // Remix has no reactive memo, so a data list is handed over once per array
  // given: pass a new array to change it. Recomputing on every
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

  // A browser keeps the instance once the component committed; a server never runs tasks.
  handle.queueTask(() => {
    if (!handle.signal.aborted) {
      keep(instance)
    }
  })
  handle.signal.addEventListener("abort", () => instance.destroy(), { once: true })

  const reads = trackReads<P>(handle, instance, sync)
  const value: PrimitiveHandle<P> = {
    primitive,
    instance,
    get state() {
      return reads.state
    },
    // Read when used, since reading it wakes an asleep instance.
    get api() {
      sync()
      return instance.api as TypesOf<P>["api"]
    },
    present: reads.present,
    slotState: reads.slotState,
    part(slot, props) {
      sync()
      return partMixinFactory(instance.part(slot, props ?? emptyProps), props ?? emptyProps)
    },
    sync,
  }
  return value
}

/**
 * What a component reads of an instance in render, and renders it again when
 * that changes: `state`, a slot's presence, or the keys of a slot's state.
 */
type Reads<P extends Primitive> = Pick<PrimitiveHandle<P>, "state" | "present" | "slotState">

function trackReads<P extends Primitive>(handle: Handle<any, any>, instance: ReturnType<P>, sync: () => void): Reads<P> {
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

  return {
    get state() {
      sync()
      track()
      return instance.get() as TypesOf<P>["state"]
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
  }
}

/**
 * An instance as one component reads it: its state, presence and slot state
 * render that component again when they change.
 * @stable
 */
export type PrimitiveView<P extends Primitive> = Pick<PrimitiveHandle<P>, "primitive" | "instance" | "api"> & Reads<P>

const views = new WeakMap<Handle<any, any>, Map<PrimitiveHandle<any>, PrimitiveView<any>>>()

/** `owner` read by the component `handle`, which renders again when what it read changes. */
export function viewOf<P extends Primitive>(handle: Handle<any, any>, owner: PrimitiveHandle<P>): PrimitiveView<P> {
  let byOwner = views.get(handle)
  if (!byOwner) {
    views.set(handle, (byOwner = new Map()))
  }
  let view = byOwner.get(owner) as PrimitiveView<P> | undefined
  if (!view) {
    const reads = trackReads<P>(handle, owner.instance, owner.sync)
    view = {
      primitive: owner.primitive,
      instance: owner.instance,
      get api() {
        return owner.api
      },
      get state() {
        return reads.state
      },
      present: reads.present,
      slotState: reads.slotState,
    }
    byOwner.set(owner, view)
  }
  return view
}

// ---------------------------------------------------------------------------
// Scopes: how parts find their root, and the props of the parts around them.
// ---------------------------------------------------------------------------

type Scope = {
  handle: PrimitiveHandle<Primitive>
  /** The props of the parts around, by slot, for nested parts' `from` props. */
  around: Record<string, Record<string, unknown>>
  /** The props a slot's Context gave, resolved, for the slot's own mixin inside it. */
  own?: Record<string, Record<string, unknown>>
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
 * A value shared with the components inside: context keyed by its
 * provider component. Read it in render with `context.get(handle)`.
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

const listening = new WeakMap<object, Set<object>>()

/**
 * The instance a root registered under `controller`, for a part rendered
 * outside it. The component renders again when the root comes or goes.
 */
export function controllerTarget(
  handle: Handle<any, any> | MixinHandle<any, any>,
  controller: object,
  signal: AbortSignal = handle.signal,
): PrimitiveHandle<any> | undefined {
  let heard = listening.get(handle)
  if (!heard) {
    listening.set(handle, (heard = new Set()))
  }
  if (!heard.has(controller)) {
    heard.add(controller)
    const entry = controllerEntry(controller)
    const listener = () => safeUpdate(handle, signal)
    entry.listeners.add(listener)
    signal.addEventListener("abort", () => entry.listeners.delete(listener), { once: true })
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
 * renders into, so nested popups follow it.
 */
export const ContainerContext = createContext<Element | DocumentFragment | null | undefined>("UiSdkContainer")

/** Whether Remix's `Portal` takes it as a container: an HTML element of this document. */
const takenByRemix = (target: Element | DocumentFragment): target is HTMLElement =>
  target.nodeType === 1 &&
  (target as Element).namespaceURI === "http://www.w3.org/1999/xhtml" &&
  target.ownerDocument === document

/**
 * Renders its children into `container`, keeping the context around it.
 * Without a container they render in place, which suits popups: core puts
 * them in the top layer. In a browser without a top layer they go to
 * `document.body`. On a server, where there's no container, they render in
 * place. An HTML element of this document takes them through Remix's
 * `Portal`, in their own component tree. A shadow root, or an element of
 * another document like an iframe's, which Remix's doesn't take, gets them in
 * a root of their own. They mount again when the container changes.
 * @stable
 */
export function Portal(handle: Handle<{ container?: Element | DocumentFragment | null | undefined; children?: RemixNode }>) {
  return () => {
    const { container, children } = handle.props
    const target = typeof document === "undefined" ? null : portalTarget(container ?? undefined)
    if (!target) {
      return children
    }
    // Popups inside follow a container that was given, not the fallback.
    const content = withContainer(container ?? undefined, children)
    return takenByRemix(target) ? (
      <RemixPortal container={target}>{content}</RemixPortal>
    ) : (
      <RootPortal container={target}>{content}</RootPortal>
    )
  }
}

/**
 * A portal into what Remix's `Portal` doesn't take. The children render in a
 * root of their own, between two markers at the end of the container, with
 * the context around the portal, and again whenever it renders.
 */
function RootPortal(handle: Handle<{ container: Element | DocumentFragment; children?: RemixNode }>) {
  let root: ReturnType<typeof createRangeRoot> | undefined
  let markers: [Comment, Comment] | undefined
  let target: Element | DocumentFragment | undefined
  const close = () => {
    root?.dispose()
    markers?.forEach((marker) => marker.remove())
    root = undefined
    markers = undefined
  }
  handle.signal.addEventListener("abort", close, { once: true })
  return () => {
    const { container, children } = handle.props
    handle.queueTask(() => {
      if (handle.signal.aborted) {
        return
      }
      if (target !== container || !root) {
        close()
        target = container
        const owner = container.ownerDocument ?? document
        markers = [owner.createComment("ui-sdk-portal"), owner.createComment("/ui-sdk-portal")]
        container.append(...markers)
        root = createRangeRoot(markers, { getContext: (type) => handle.context.get(type as never) })
      }
      root.render(children)
      root.flush()
    })
    return null
  }
}

/** Sets the container popups inside render into, when one is given. */
export function withContainer(container: Element | DocumentFragment | null | undefined, node: RemixNode): RemixNode {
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
  class?: string | ((state: State) => string | undefined) | undefined
  /** Styles, or a function of the part's state that returns them. */
  style?: HostProps<T>["style"] | ((state: State) => HostProps<T>["style"]) | undefined
  /** Content, or a function of the part's state that returns it. */
  children?: RemixNode | ((state: State) => RemixNode) | undefined
  /**
   * Renders your own element instead of the part's tag. Spread `props` on
   * it: they carry the part's attributes, handlers and behavior in `mix`.
   */
  render?: ((props: ElementProps, state: State) => RemixNode) | undefined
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
      // The container decides where the content renders, so it isn't passed to core.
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
  render(
    slotProps: Forwardable<PropsOf<P, S>>,
    props?: PartProps<any, StateOf<P, S>> & Record<string, unknown>,
  ): RemixNode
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
      // The parts inside find this instance, and the props of a slot that
      // nested parts read with `from`.
      const { Provider, provides, keyed } = analysedScope(primitive)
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
  handle: Handle<
    Forwardable<Named<P, S>> & DistributiveOmit<PartProps<T, PartState<P, S>>, keyof Named<P, S>> & Connectable<P>
  >,
) => () => RemixNode

/** A part of a primitive with a `controller` option can be rendered outside its root, given the root's controller. */
type Connectable<P extends Primitive> = "controller" extends keyof OptionsOf<P>
  ? { controller?: OptionsOf<P>["controller"] | undefined }
  : {}

type RootSlot<P extends Primitive> = "root" & SlotName<P>

type RootProps<P extends Primitive, T extends Tag | undefined> = T extends Tag
  ? Forwardable<OptionsOf<P>> &
      Forwardable<Named<P, RootSlot<P>>> &
      DistributiveOmit<PartProps<T, PartState<P, RootSlot<P>>>, keyof OptionsOf<P> | keyof Named<P, RootSlot<P>>>
  : Forwardable<OptionsOf<P>> & { children?: RemixNode }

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


/** What a slot's props need from around it: generated ids, a key, and props `from` enclosing slots. */
type SlotInfo = {
  slot: string
  ids: string[]
  key: string | undefined
  froms: { prop: string; slot: string; fromProp: string; required: boolean }[]
}

const slotInfos = new WeakMap<Primitive, Map<string, SlotInfo>>()

function slotInfo(primitive: Primitive, slot: string): SlotInfo {
  let bySlot = slotInfos.get(primitive)
  if (!bySlot) {
    slotInfos.set(primitive, (bySlot = new Map()))
  }
  let info = bySlot.get(slot)
  if (!info) {
    info = slotInfoOf(slot, (schemaOf(primitive).slots[slot] ?? {}) as Record<string, PropSpec>)
    bySlot.set(slot, info)
  }
  return info
}

function slotInfoOf(slot: string, own: Record<string, PropSpec>): SlotInfo {
  const ownKeys = Object.keys(own)
  return {
    slot,
    ids: ownKeys.filter((key) => kindOf(own[key]) === "id"),
    key: ownKeys.find((key) => kindOf(own[key]) === "key"),
    froms: ownKeys.flatMap((prop) => {
      const from = fromOf(own[prop], prop)
      return from
        ? [{ prop, slot: from.slot, fromProp: from.prop, required: !!(own[prop] as { required?: boolean }).required }]
        : []
    }),
  }
}

/** The primitive's scope, with the slots whose props nested parts read, and the keyed slots, noted. */
function analysedScope(primitive: Primitive): ScopeInfo {
  const scope = scopeOf(primitive)
  if (!analysed.has(primitive)) {
    analysed.add(primitive)
    for (const [slot, props] of Object.entries(schemaOf(primitive).slots)) {
      for (const key in props) {
        const from = fromOf((props as Record<string, PropSpec>)[key], key)
        if (from) {
          scope.provides.add(from.slot)
        }
        if (kindOf((props as Record<string, PropSpec>)[key]) === "key") {
          scope.keyed.add(slot)
        }
      }
    }
  }
  return scope
}

const analysed = new WeakSet<Primitive>()

/**
 * Fills in a slot's props in place: ids it generates from `idBase`, the id
 * its key names, and props `from` the slots around it. `missing` reports a
 * required one with nothing around to read it from.
 */
function resolveSlotProps(
  info: SlotInfo,
  slotProps: Record<string, any>,
  scope: Scope,
  idBase: string,
  missing: (entry: SlotInfo["froms"][number]) => void,
): Record<string, any> {
  info.ids.forEach((idKey, index) => {
    slotProps[idKey] ??= `${idBase}${index ? `-${index}` : ""}`
  })
  if (info.key) {
    slotProps.id ??= (scope.handle.api as any)?.internal?.keyOf(slotProps[info.key])
  }
  for (const entry of info.froms) {
    if (slotProps[entry.prop] !== undefined) {
      continue
    }
    const around = scope.around[entry.slot]
    if (!around && entry.required) {
      missing(entry)
    }
    // Inside a part that leaves the prop out, it's `null`, not `undefined`:
    // a command inside the first page, which has no value, is only there.
    slotProps[entry.prop] = around ? (around[entry.fromProp] ?? null) : undefined
  }
  return slotProps
}

/** The scope inside a part of `slot`: the parts there read its props. */
function sharing(scope: Scope, slot: string, slotProps: Record<string, any>): Scope {
  const keyed = scopeOf(scope.handle.primitive).keyed
  const shared = keyed.has(slot) ? { ...slotProps, value: slotProps.id } : slotProps
  return { ...scope, around: { ...scope.around, [slot]: shared } }
}

/**
 * The component that owns a primitive's instance: it makes it from its props,
 * the primitive's options, shares it with the parts inside, and renders only
 * its children. It's every namespace's `Context`.
 */
function contextComponent<P extends Primitive>(primitive: P): RootComponent<P, undefined> {
  const schema = schemaOf(primitive)
  const { Provider } = analysedScope(primitive)
  const containable = "container" in schema.options

  function Context(handle: Handle<Record<string, any>>) {
    const owner = usePrimitive(handle, primitive, () => split(handle.props, schema.options)[0] as OptionsOf<P>)
    const scope = scopeFor(owner as PrimitiveHandle<Primitive>)
    return () => {
      owner.sync()
      provideController(handle, (handle.props as { controller?: object }).controller, owner)
      const inside = <Provider value={scope}>{handle.props.children}</Provider>
      const container = (handle.props as { container?: Element | null }).container
      return containable && container !== undefined ? (
        <ContainerContext.Provider value={container}>{inside}</ContainerContext.Provider>
      ) : (
        inside
      )
    }
  }
  Object.defineProperty(Context, "name", { value: `${pascal(primitive.name ?? "")}Context` })
  return Context as unknown as RootComponent<P, undefined>
}

/**
 * What a component made by `createParts` renders: its primitive, slot and
 * tag. Tools read it, like the preview's docs, to write a component's markup
 * with mixins.
 */
export type PartInfo = { primitive: Primitive; slot: string; tag: Tag | undefined }

/** The part a component made by `createParts` renders, or undefined for any other component. */
export function partInfo(component: unknown): PartInfo | undefined {
  return typeof component === "function" ? (component as { uiSdkPart?: PartInfo }).uiSdkPart : undefined
}

/** Marks `component`, which renders `of`, as the same part, for `partInfo`. */
export function samePart<C>(component: C, of: unknown): C {
  const info = partInfo(of)
  if (info) {
    Object.defineProperty(component, "uiSdkPart", { value: info })
  }
  return component
}

/** Any namespace, as the code that makes and reads namespaces sees it. */
type AnyMixins = { readonly primitive: Primitive } & Record<string, any>

const isMixins = (value: unknown): value is AnyMixins =>
  typeof value === "object" && value !== null && "primitive" in value && "Context" in value

/**
 * Components over a primitive's mixins, for parts that come with an element:
 * sugar over `createMixins`. `Root` is the namespace's `Context`, around the
 * root's element when `tags` names one. Each other slot named in `tags`
 * becomes a component that renders that tag, named in Pascal case, like
 * `TabIcon` for `tab-icon`, and made a part by the same part mixin as
 * `createMixins`' mixins. Every part takes `mix`, `render`, and a class, style
 * and children that may be functions of its state. Unlike a mixin, a part
 * component renders nothing while its part isn't present.
 *
 * Pass the namespace `createMixins` made, or the primitive, whose namespace
 * it makes.
 *
 * @example
 * export const tabs = createMixins(tabsPrimitive)
 * const { Root: Tabs, List: TabsList, Tab: TabsTab, Panel: TabsPanel } = createParts(tabs, {
 *   root: "div", list: "div", tab: "button", panel: "div",
 * })
 * @stable
 */
export function createParts<P extends Primitive, const Tags extends { [S in SlotName<P>]?: Tag }>(
  source: P | ({ readonly primitive: P } & Pick<AnyMixins, "read">),
  tags: Tags,
): Parts<P, Tags> {
  const mixins: AnyMixins = isMixins(source) ? source : createMixins(source)
  const primitive = mixins.primitive as P
  const schema = schemaOf(primitive)
  const { Provider, provides } = analysedScope(primitive)
  const name = pascal(primitive.name ?? "")
  const controllable = "controller" in schema.options
  const rootTag = (tags as Record<string, Tag | undefined>).root
  const parts: Record<string, unknown> = {}

  const partComponent = (slot: string, tag: Tag) => {
    const own = schema.slots[slot] ?? {}
    const info = slotInfo(primitive, slot)
    const partName = slot === "root" ? name : name + pascal(slot)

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
        resolveSlotProps(info, slotProps, scope, `ui-sdk-${handle.id}`, (entry) => {
          throw new Error(`<${partName}> must be used inside <${name}${pascal(entry.slot)}>.`)
        })
        const element = view.render(scope.handle, slotProps, rest, tag)
        if (!provides.has(slot)) {
          return connected ? <Provider value={scope}>{element}</Provider> : element
        }
        return <Provider value={sharing(scope, slot, slotProps)}>{element}</Provider>
      }
    }
    Object.defineProperty(PartComponent, "name", { value: slot === "root" ? `${name}Root` : partName })
    Object.defineProperty(PartComponent, "uiSdkPart", { value: { primitive, slot, tag } satisfies PartInfo })
    return PartComponent
  }

  if (rootTag) {
    // The Context, around the root's own element.
    const Context = mixins.Context as unknown as (handle: Handle<Record<string, any>>) => () => RemixNode
    const RootPart = partComponent("root", rootTag) as (handle: Handle<Record<string, any>>) => () => RemixNode
    function Root(handle: Handle<Record<string, any>>) {
      return () => {
        const [options, rest] = split(handle.props, schema.options)
        return (
          <Context {...options}>
            <RootPart {...rest} />
          </Context>
        )
      }
    }
    Object.defineProperty(Root, "name", { value: name })
    Object.defineProperty(Root, "uiSdkPart", { value: { primitive, slot: "root", tag: rootTag } satisfies PartInfo })
    parts.Root = Root
  } else {
    parts.Root = mixins.Context
  }

  for (const [slot, tag] of Object.entries(tags as Record<string, Tag>)) {
    if (slot !== "root") {
      parts[pascal(slot)] = partComponent(slot, tag)
    }
  }
  return parts as Parts<P, Tags>
}

// ---------------------------------------------------------------------------
// createMixins: a Context, a mixin per part, and changes as DOM events
// ---------------------------------------------------------------------------

type Camel<Name extends string> = Name extends `${infer Head}-${infer Tail}` ? `${Head}${Capitalize<Camel<Tail>>}` : Name

// Typing a namespace from core's generic description. Core describes a
// primitive whose types depend on a type parameter, like a select's value or
// a tree's selection mode, as a `generic` whose options, part props and slot
// states are written with `this["T"]`; a renderer applies it to a `T`.

/** The generic description core gives a primitive; `never` when its types don't depend on one. */
type GenericOf<P> = P extends { generic?: infer G } ? (unknown extends G ? never : NonNullable<G>) : never

/** What a primitive's type parameter can be, as core constrains it: `string` for tabs' values, `unknown` for a select's. */
export type TypeParameterOf<P> = GenericOf<P> extends { T: infer T } ? T : never

/**
 * The type parameter a namespace types its parts, listeners and reads with
 * until `of<T>()` names another: the widest one core allows, like either of
 * a tree's modes, or core's default where it allows any type, like `string`
 * for a select's values.
 * @stable
 */
export type DefaultTypeOf<P> = [GenericOf<P>] extends [never]
  ? never
  : unknown extends TypeParameterOf<P>
    ? GenericOf<P> extends { defaults: { T: infer D } }
      ? D
      : unknown
    : TypeParameterOf<P>

type Applied<P, T> = GenericOf<P> & { T: T }

/** A primitive's options, with its type parameter `T`. @stable */
export type TypedOptions<P extends Primitive, T = DefaultTypeOf<P>> = [GenericOf<P>] extends [never]
  ? OptionsOf<P>
  : Applied<P, T> extends { options: infer Options }
    ? Options
    : OptionsOf<P>

/** The slots a generic description names: not core's `Record<string, object>` it may be merged with. */
type NamedSlots<T> = { [K in keyof T as string extends K ? never : K]: T[K] }

type GenericParts<P, T, Key extends "props" | "state"> = [GenericOf<P>] extends [never]
  ? {}
  : Applied<P, T> extends { [K in Key]: infer Slots }
    ? NamedSlots<Slots>
    : {}

/** A slot's props, with the primitive's type parameter `T`. @stable */
export type TypedProps<P extends Primitive, S extends SlotName<P>, T = DefaultTypeOf<P>> =
  S extends keyof GenericParts<P, T, "props">
    ? Omit<Named<P, S>, keyof GenericParts<P, T, "props">[S]> & GenericParts<P, T, "props">[S]
    : Named<P, S>

/** The state a slot hands its render functions, with the primitive's type parameter `T`. @stable */
export type TypedSlotState<P extends Primitive, S extends SlotName<P>, T = DefaultTypeOf<P>> =
  S extends keyof GenericParts<P, T, "state"> ? GenericParts<P, T, "state">[S] : StateOf<P, S>

/**
 * The instance's state. Core keeps a value of any type as `unknown`: it's
 * typed here as its options type it, with `T`.
 */
type TypedState<P extends Primitive, T> =
  TypesOf<P>["state"] extends infer State
    ? "value" extends keyof State
      ? unknown extends State["value"]
        ? "value" extends keyof TypedOptions<P, T>
          ? Omit<State, "value"> & { readonly value: Exclude<TypedOptions<P, T>["value"], undefined> }
          : State
        : State
      : State
    : never

/** The callbacks of a primitive's options that report a change, and dispatch an event for it. */
export type ChangeCallback<P extends Primitive, T = DefaultTypeOf<P>> = {
  [K in keyof TypedOptions<P, T>]-?: K extends `on${string}Change` | `on${string}ChangeComplete` | `on${string}Commit`
    ? K
    : never
}[keyof TypedOptions<P, T>] &
  string

type CallbackValue<Callback> = Callback extends (value: infer Value, ...rest: any[]) => any ? Value : never
type CallbackDetails<Callback> = Callback extends (...args: infer Args) => any
  ? Args extends [any, infer Details, ...any[]]
    ? Details
    : Args extends [any, (infer Details)?, ...any[]]
      ? Details | undefined
      : undefined
  : never

/**
 * The event a change callback's call dispatches, typed by the callback's
 * value and details. A callback with an overload per mode, like a
 * combobox's single and multiple, gives the union of their values.
 */
export type ChangeEventOf<Callback> = [NonNullable<Callback>] extends [never]
  ? UiSdkChangeEvent
  : UiSdkChangeEvent<CallbackValue<NonNullable<Callback>>, CallbackDetails<NonNullable<Callback>>>

/** An `on()` mixin for one of a primitive's change events. */
export type ChangeListener<Event extends UiSdkChangeEvent<any, any>> = <Target extends HTMLElement = HTMLElement>(
  handler: (event: Dispatched<Event, Target>, signal: AbortSignal) => void | Promise<void>,
  capture?: boolean,
) => MixinDescriptor<Target, any, ElementProps>

/**
 * A slot's mixin: its argument is the slot's props, which its Context, or the
 * parts around, can supply. `id` tells apart the parts of a slot used more
 * than once that nothing else tells apart, like two scrollbars.
 */
export type SlotMixin<P extends Primitive, S extends SlotName<P>, T = DefaultTypeOf<P>> = (
  props?: Optional<TypedProps<P, S, T>> & Connectable<P> & { id?: string | undefined },
) => MixinDescriptor<HTMLElement, any, ElementProps>

/** A slot's Context: the slot's props, shared with its own mixin and the parts inside. */
export type SlotContext<P extends Primitive, S extends SlotName<P>, T = DefaultTypeOf<P>> = (
  handle: Handle<Optional<TypedProps<P, S, T>> & { children?: RemixNode }>,
) => () => RemixNode

/**
 * A namespace's `Context`. A primitive whose types depend on a type
 * parameter gets a generic one, which infers it from its props, like a
 * select's from its `items` or `defaultValue`, so its callbacks are typed by
 * them.
 */
export type ContextComponent<P extends Primitive, T = DefaultTypeOf<P>> = [GenericOf<P>] extends [never]
  ? (handle: Handle<Forwardable<OptionsOf<P>> & { children?: RemixNode }>) => () => RemixNode
  : <U = T>(handle: Handle<Forwardable<TypedOptions<P, U>> & { children?: RemixNode }>) => () => RemixNode

/** The nearest instance as `read(handle)` gives it, typed with the namespace's `T`. */
export type NamespaceView<P extends Primitive, T = DefaultTypeOf<P>> = Omit<PrimitiveView<P>, "state" | "slotState"> & {
  /** The instance's state. Reading it in render renders the component again when it changes. */
  readonly state: TypedState<P, T>
  /** The state a slot hands its render functions. Reading it in render renders the component again when it changes. */
  slotState<S extends SlotName<P>>(slot: S, props?: Optional<TypedProps<P, S, T>>): TypedSlotState<P, S, T>
}

/**
 * What `createMixins` makes from a primitive: a `Context` that owns the
 * instance, a mixin per slot, a Context per slot, and an `on()` mixin per
 * change it reports. `T` is the primitive's type parameter, if its types
 * depend on one; `of<T>()` names it.
 * @stable
 */
export type Mixins<P extends Primitive, T = DefaultTypeOf<P>, E extends readonly Extension[] = []> = {
  /** The primitive. */
  readonly primitive: P
  /**
   * Makes the instance from its props, the primitive's options, and shares it
   * with the parts inside. Renders only its children.
   */
  Context: ContextComponent<P, T>
  /** The nearest instance, as this component reads it in render: it renders again when what it read changes. */
  read(handle: Handle<any, any>): NamespaceView<P, T>
  /** The DOM event type a change callback dispatches, for `on()` and `addEventListener`. */
  eventType(callback: ChangeCallback<P, T>): `ui-sdk:${string}`
} & ([GenericOf<P>] extends [never]
  ? {}
  : {
      /**
       * The same namespace, typed with `T` as the primitive's type
       * parameter: a select's or listbox's value type, a tree's mode.
       * Its part mixins then take only values of `T`, and its listeners
       * and reads give them.
       *
       * @example
       * type Size = "s" | "m" | "l"
       * const sizes = select.of<Size>()
       * sizes.onValueChange((event) => event.value) // Size | Size[] | null
       */
      of<U extends TypeParameterOf<P>>(): Mixins<P, U, E>
    }) & { [S in SlotName<P> as Camel<S>]: SlotMixin<P, S, T> } & {
    [S in SlotName<P> as `${Pascal<S>}Context`]: SlotContext<P, S, T>
  } & { [K in ChangeCallback<P, T>]: ChangeListener<ChangeEventOf<TypedOptions<P, T>[K]>> } & ExtensionMixins<
    E,
    SlotName<P>
  >

const camel = (name: string) => name.replace(/-(\w)/g, (_, char: string) => char.toUpperCase())

/**
 * A primitive as a namespace of mixins, like `@remix-run/ui`'s primitives:
 * a `Context` component owns the instance, and every part is a mixin on an
 * element you write. Each part renders its attributes into server HTML, binds core's
 * behavior once it's in the page, and stays in the page with `hidden` while
 * the part isn't present. Changes are DOM events: `onValueChange` becomes a
 * bubbling, cancelable `ui-sdk:<name>-value-change`, which the namespace's
 * `onValueChange(handler)` mixin listens for.
 *
 * It shares its scope with the components `createParts` makes, so a mixin
 * works inside a component root, and a component inside a `Context`.
 *
 * @example
 * const tabs = createMixins(tabsPrimitive)
 *
 * <tabs.Context defaultValue="a">
 *   <div mix={[tabs.root(), tabs.onValueChange((event) => console.log(event.value))]}>
 *     <div mix={tabs.list()} aria-label="Sections">
 *       <button mix={tabs.tab({ value: "a" })}>A</button>
 *       <button mix={tabs.tab({ value: "b" })}>B</button>
 *     </div>
 *     <div mix={tabs.panel({ value: "a" })}>…</div>
 *     <div mix={tabs.panel({ value: "b" })}>…</div>
 *   </div>
 * </tabs.Context>
 * @stable
 */
export function createMixins<P extends Primitive, const E extends readonly Extension[] = []>(
  primitive: P,
  extensions?: E,
): Mixins<P, DefaultTypeOf<P>, E> {
  let made = namespaces.get(primitive)
  if (!made) {
    namespaces.set(primitive, (made = makeMixins(primitive)))
  }
  for (const extension of extensions ?? []) {
    addExtension(made, extension)
  }
  return made as Mixins<P, DefaultTypeOf<P>, E>
}

/**
 * A core extension: slots a primitive gains once it's installed, like a
 * menu's checkbox and radio items. Pass a primitive's extensions to
 * `createMixins`, and each of their slots gets a mixin and a Context, which
 * install the extension on the instance as they're used, as the components do.
 */
export type Extension = { readonly slots: Readonly<Record<string, object>> }

/** The mixins and Contexts of extensions' slots. Their props aren't typed: pass what core's slot takes. */
export type ExtensionMixins<E extends readonly Extension[], Known extends string = never> = [E[number]] extends [never]
  ? {}
  : ExtensionSlotMixins<E, Known>

type ExtensionSlotMixins<E extends readonly Extension[], Known extends string> = {
  [S in Exclude<Extract<keyof E[number]["slots"], string>, Known> as Camel<S>]: (
    props?: Record<string, unknown> & { controller?: object },
  ) => MixinDescriptor<HTMLElement, any, ElementProps>
} & {
  [S in Exclude<Extract<keyof E[number]["slots"], string>, Known> as `${Pascal<S>}Context`]: (
    handle: Handle<Record<string, unknown> & { children?: RemixNode }>,
  ) => () => RemixNode
}

/** One namespace per primitive, so `createParts(primitive)` and `createMixins(primitive)` share theirs. */
const namespaces = new WeakMap<Primitive, AnyMixins>()

/** What a namespace's slot mixins are made from. */
type NamespaceKit = {
  primitive: Primitive
  Provider: ScopeInfo["Provider"]
  name: string
  label: string
  controllable: boolean
}
const kits = new WeakMap<object, NamespaceKit>()
const installed = new WeakMap<object, Set<Extension>>()

function addExtension(mixins: AnyMixins, extension: Extension) {
  let done = installed.get(mixins)
  if (!done) {
    installed.set(mixins, (done = new Set()))
  }
  if (done.has(extension)) {
    return
  }
  done.add(extension)
  const kit = kits.get(mixins)!
  for (const [slot, definition] of Object.entries(extension.slots)) {
    const own = ((definition as { props?: Record<string, PropSpec> }).props ?? {}) as Record<string, PropSpec>
    addSlot(mixins as unknown as Record<string, unknown>, kit, slot, own, extension)
  }
}

function makeMixins<P extends Primitive>(primitive: P): AnyMixins {
  const schema = schemaOf(primitive)
  const { Provider } = analysedScope(primitive)
  const name = pascal(primitive.name ?? "")
  const label = camel(primitive.name ?? "")
  const controllable = "controller" in schema.options
  const mixins: Record<string, unknown> = { primitive }
  const kit: NamespaceKit = { primitive, Provider, name, label, controllable }
  kits.set(mixins, kit)

  mixins.Context = contextComponent(primitive)

  mixins.read = (handle: Handle<any, any>) => {
    const owner = readScope(handle, primitive)?.handle
    if (!owner) {
      throw new Error(`${label}.read() must be called inside <${label}.Context>.`)
    }
    return viewOf(handle, owner)
  }
  mixins.eventType = (callback: string) => changeEventType(primitive, callback)
  // `of<T>()` only names a type: it's the same namespace.
  mixins.of = () => mixins

  for (const slot of Object.keys(schema.slots)) {
    addSlot(mixins, kit, slot, (schema.slots[slot] ?? {}) as Record<string, PropSpec>)
  }

  for (const callback of Object.keys(schema.options)) {
    if (kindOf(schema.options[callback]) === "callback" && changeCallback.test(callback)) {
      const type = changeEventType(primitive, callback)
      mixins[callback] = (handler: (event: never, signal: AbortSignal) => void, capture?: boolean) =>
        on(type as never, handler as never, capture)
    }
  }
  return mixins as AnyMixins
}

/** A slot's mixin and Context. An extension's slot installs its extension on the instance first. */
function addSlot(
  mixins: Record<string, unknown>,
  kit: NamespaceKit,
  slot: string,
  own: Record<string, PropSpec>,
  extension?: Extension,
) {
  const { primitive, Provider, name, label, controllable } = kit
  const info = extension ? slotInfoOf(slot, own) : slotInfo(primitive, slot)
  const mixinName = camel(slot)
  const missing = (entry: SlotInfo["froms"][number]) => {
    throw new Error(
      `${label}.${mixinName}() needs its ${entry.prop}: pass it, or put the element inside <${label}.${pascal(entry.slot)}Context>.`,
    )
  }
  const install = (scope: Scope) => {
    if (extension) {
      ;(scope.handle.instance as { use(extension: unknown): void }).use(extension)
    }
  }

  mixins[mixinName] = createMixin<HTMLElement, [props?: Record<string, any>], ElementProps>((handle) => {
    // A mixin's signal is only readable in setup.
    const signal = handle.signal
    return (...rest: unknown[]) => {
      // Remix passes the host's props last; `tabs.tab()` has no props of its own.
      const given = (rest.length > 1 ? rest[0] : undefined) as Record<string, any> | undefined
      let scope = handle.context.get(Provider as never) as Scope | undefined
      const { controller, ...args } = given ?? {}
      if (controllable && controller) {
        // A part outside its Context, like a trigger elsewhere on the page,
        // connects through the Context's controller, and stays plain until it's there.
        const target = controllerTarget(handle, controller, signal)
        if (!target) {
          return handle.element
        }
        scope = scopeFor(target)
      }
      if (!scope) {
        throw new Error(`${label}.${mixinName}() must be used inside <${label}.Context>.`)
      }
      install(scope)
      const fromContext = scope.own?.[slot]
      const slotProps = identified(
        own,
        fromContext
          ? { ...fromContext, ...pick(args, own, true) }
          : resolveSlotProps(info, pick(args, own, true), scope, `ui-sdk-${handle.id}`, missing),
        info,
        scope,
      )
      scope.handle.sync()
      return placedPartMixin(scope.handle.instance.part(slot as never, slotProps as never), slotProps)
    }
  })

  // Every slot, the root too: a radio group's radios are its `root` slot, whose
  // value each radio's indicator and input read.
  const SlotContextComponent = (handle: Handle<Record<string, any>>) => () => {
    const scope = readScope(handle, primitive)
    if (!scope) {
      throw new Error(`<${label}.${pascal(slot)}Context> must be used inside <${label}.Context>.`)
    }
    install(scope)
    const { children, ...props } = handle.props
    const slotProps = identified(
      own,
      resolveSlotProps(info, pick(props, own, true), scope, `ui-sdk-${handle.id}`, missing),
      info,
      scope,
    )
    const inside = sharing(scope, slot, slotProps)
    return <Provider value={{ ...inside, own: { ...scope.own, [slot]: slotProps } }}>{children}</Provider>
  }
  Object.defineProperty(SlotContextComponent, "name", { value: `${name}${pascal(slot)}Context` })
  mixins[`${pascal(slot)}Context`] = SlotContextComponent
}

/**
 * Core tells the parts of one slot apart by their `id`, or else their
 * `value`. A slot repeated by position, like a slider's thumbs, has only an
 * `index`, so that becomes its id, as the components pass it. A slot repeated
 * once per enclosing part, like a command item's shortcut, takes the key of
 * the part around it, given through its Context. A slot whose id prop has
 * another name, like a menu radio group's `name`, is known by that.
 */
function identified(
  own: Record<string, unknown>,
  props: Record<string, any>,
  info?: SlotInfo,
  scope?: Scope,
): Record<string, any> {
  if ("id" in own || props.id != null || props.value != null) {
    return props
  }
  // An id prop by another name, like a menu radio group's `name`, which its items find it by.
  const named = info?.ids.find((key) => props[key] != null)
  if (named) {
    return { ...props, id: String(props[named]) }
  }
  if (typeof props.index === "number") {
    return { ...props, id: String(props.index) }
  }
  for (const entry of info?.froms ?? []) {
    const around = scope?.around[entry.slot]
    const key = around?.id ?? around?.value
    if (key != null) {
      return { ...props, id: `${entry.slot}:${String(key)}` }
    }
  }
  return props
}

/** The keys of `props` the slot names, which become its props; the rest isn't the slot's. With `identity`, `id` too. */
function pick(props: Record<string, any>, own: Record<string, unknown>, identity = false): Record<string, any> {
  const picked: Record<string, any> = {}
  for (const key in props) {
    // A mixin's `id` argument is the part's identity in core, like a toast's
    // id, even when the slot doesn't name it: the element's id is its own prop.
    if ((key in own || (identity && key === "id")) && props[key] !== undefined) {
      picked[key] = props[key]
    }
  }
  return picked
}
